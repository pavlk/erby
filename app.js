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
	if (region.ab.M === region.aj.M)
	{
		return 'on line ' + region.ab.M;
	}
	return 'on lines ' + region.ab.M + ' through ' + region.aj.M;
}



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
				if (Object.prototype.hasOwnProperty.call(value, key))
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
	var unwrapped = _Json_unwrap(value);
	if (!(key === 'toJSON' && typeof unwrapped === 'function'))
	{
		object[key] = unwrapped;
	}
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
		impl.a7,
		impl.bC,
		impl.bz,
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




// HELPERS


var _VirtualDom_divertHrefToApp;

var _VirtualDom_doc = typeof document !== 'undefined' ? document : {};


function _VirtualDom_appendChild(parent, child)
{
	parent.appendChild(child);
}

var _VirtualDom_init = F4(function(virtualNode, flagDecoder, debugMetadata, args)
{
	// NOTE: this function needs _Platform_export available to work

	/**/
	var node = args['node'];
	//*/
	/**_UNUSED/
	var node = args && args['node'] ? args['node'] : _Debug_crash(0);
	//*/

	node.parentNode.replaceChild(
		_VirtualDom_render(virtualNode, function() {}),
		node
	);

	return {};
});



// TEXT


function _VirtualDom_text(string)
{
	return {
		$: 0,
		a: string
	};
}



// NODE


var _VirtualDom_nodeNS = F2(function(namespace, tag)
{
	return F2(function(factList, kidList)
	{
		for (var kids = [], descendantsCount = 0; kidList.b; kidList = kidList.b) // WHILE_CONS
		{
			var kid = kidList.a;
			descendantsCount += (kid.b || 0);
			kids.push(kid);
		}
		descendantsCount += kids.length;

		return {
			$: 1,
			c: tag,
			d: _VirtualDom_organizeFacts(factList),
			e: kids,
			f: namespace,
			b: descendantsCount
		};
	});
});


var _VirtualDom_node = _VirtualDom_nodeNS(undefined);



// KEYED NODE


var _VirtualDom_keyedNodeNS = F2(function(namespace, tag)
{
	return F2(function(factList, kidList)
	{
		for (var kids = [], descendantsCount = 0; kidList.b; kidList = kidList.b) // WHILE_CONS
		{
			var kid = kidList.a;
			descendantsCount += (kid.b.b || 0);
			kids.push(kid);
		}
		descendantsCount += kids.length;

		return {
			$: 2,
			c: tag,
			d: _VirtualDom_organizeFacts(factList),
			e: kids,
			f: namespace,
			b: descendantsCount
		};
	});
});


var _VirtualDom_keyedNode = _VirtualDom_keyedNodeNS(undefined);



// CUSTOM


function _VirtualDom_custom(factList, model, render, diff)
{
	return {
		$: 3,
		d: _VirtualDom_organizeFacts(factList),
		g: model,
		h: render,
		i: diff
	};
}



// MAP


var _VirtualDom_map = F2(function(tagger, node)
{
	return {
		$: 4,
		j: tagger,
		k: node,
		b: 1 + (node.b || 0)
	};
});



// LAZY


function _VirtualDom_thunk(refs, thunk)
{
	return {
		$: 5,
		l: refs,
		m: thunk,
		k: undefined
	};
}

var _VirtualDom_lazy = F2(function(func, a)
{
	return _VirtualDom_thunk([func, a], function() {
		return func(a);
	});
});

var _VirtualDom_lazy2 = F3(function(func, a, b)
{
	return _VirtualDom_thunk([func, a, b], function() {
		return A2(func, a, b);
	});
});

var _VirtualDom_lazy3 = F4(function(func, a, b, c)
{
	return _VirtualDom_thunk([func, a, b, c], function() {
		return A3(func, a, b, c);
	});
});

var _VirtualDom_lazy4 = F5(function(func, a, b, c, d)
{
	return _VirtualDom_thunk([func, a, b, c, d], function() {
		return A4(func, a, b, c, d);
	});
});

var _VirtualDom_lazy5 = F6(function(func, a, b, c, d, e)
{
	return _VirtualDom_thunk([func, a, b, c, d, e], function() {
		return A5(func, a, b, c, d, e);
	});
});

var _VirtualDom_lazy6 = F7(function(func, a, b, c, d, e, f)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f], function() {
		return A6(func, a, b, c, d, e, f);
	});
});

var _VirtualDom_lazy7 = F8(function(func, a, b, c, d, e, f, g)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f, g], function() {
		return A7(func, a, b, c, d, e, f, g);
	});
});

var _VirtualDom_lazy8 = F9(function(func, a, b, c, d, e, f, g, h)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f, g, h], function() {
		return A8(func, a, b, c, d, e, f, g, h);
	});
});



// FACTS


var _VirtualDom_on = F2(function(key, handler)
{
	return {
		$: 'a0',
		n: key,
		o: handler
	};
});
var _VirtualDom_style = F2(function(key, value)
{
	return {
		$: 'a1',
		n: key,
		o: value
	};
});
var _VirtualDom_property = F2(function(key, value)
{
	return {
		$: 'a2',
		n: key,
		o: value
	};
});
var _VirtualDom_attribute = F2(function(key, value)
{
	return {
		$: 'a3',
		n: key,
		o: value
	};
});
var _VirtualDom_attributeNS = F3(function(namespace, key, value)
{
	return {
		$: 'a4',
		n: key,
		o: { f: namespace, o: value }
	};
});



// XSS ATTACK VECTOR CHECKS
//
// For some reason, tabs can appear in href protocols and it still works.
// So '\tjava\tSCRIPT:alert("!!!")' and 'javascript:alert("!!!")' are the same
// in practice. That is why _VirtualDom_RE_js and _VirtualDom_RE_js_html look
// so freaky.
//
// Pulling the regular expressions out to the top level gives a slight speed
// boost in small benchmarks (4-10%) but hoisting values to reduce allocation
// can be unpredictable in large programs where JIT may have a harder time with
// functions are not fully self-contained. The benefit is more that the js and
// js_html ones are so weird that I prefer to see them near each other.


var _VirtualDom_RE_script = /(^|:)script$/i;
var _VirtualDom_RE_on_formAction = /^(on|formAction$)/i;
var _VirtualDom_RE_js = /^[\0-\x20\s]*j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:/i;
var _VirtualDom_RE_js_html = /^[\0-\x20\s]*(j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:|d\s*a\s*t\s*a\s*:\s*t\s*e\s*x\s*t\s*\/\s*h\s*t\s*m\s*l\s*(,|;))/i;


function _VirtualDom_noScript(tag)
{
	return _VirtualDom_RE_script.test(tag) ? 'p' : tag;
}

function _VirtualDom_noOnOrFormAction(key)
{
	return _VirtualDom_RE_on_formAction.test(key) ? 'data-' + key : key;
}

function _VirtualDom_noInnerHtmlOrFormAction(key)
{
	return key == 'innerHTML' || key == 'outerHTML' || key == 'formAction' || key == '\x5F_proto_\x5F' ? 'data-' + key : key;
}

function _VirtualDom_noJavaScriptUri(value)
{
	return _VirtualDom_RE_js.test(value)
		? /**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		: value;
}

function _VirtualDom_noJavaScriptOrHtmlUri(value)
{
	return _VirtualDom_RE_js_html.test(value)
		? /**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		: value;
}

function _VirtualDom_noJavaScriptOrHtmlJson(value)
{
	return (
		(typeof _Json_unwrap(value) === 'string' && _VirtualDom_RE_js_html.test(_Json_unwrap(value)))
		||
		(Array.isArray(_Json_unwrap(value)) && _VirtualDom_RE_js_html.test(String(_Json_unwrap(value))))
	)
		? _Json_wrap(
			/**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		) : value;
}



// MAP FACTS


var _VirtualDom_mapAttribute = F2(function(func, attr)
{
	return (attr.$ === 'a0')
		? A2(_VirtualDom_on, attr.n, _VirtualDom_mapHandler(func, attr.o))
		: attr;
});

function _VirtualDom_mapHandler(func, handler)
{
	var tag = $elm$virtual_dom$VirtualDom$toHandlerInt(handler);

	// 0 = Normal
	// 1 = MayStopPropagation
	// 2 = MayPreventDefault
	// 3 = Custom

	return {
		$: handler.$,
		a:
			!tag
				? A2($elm$json$Json$Decode$map, func, handler.a)
				:
			A3($elm$json$Json$Decode$map2,
				tag < 3
					? _VirtualDom_mapEventTuple
					: _VirtualDom_mapEventRecord,
				$elm$json$Json$Decode$succeed(func),
				handler.a
			)
	};
}

var _VirtualDom_mapEventTuple = F2(function(func, tuple)
{
	return _Utils_Tuple2(func(tuple.a), tuple.b);
});

var _VirtualDom_mapEventRecord = F2(function(func, record)
{
	return {
		v: func(record.v),
		ac: record.ac,
		_: record._
	}
});



// ORGANIZE FACTS


function _VirtualDom_organizeFacts(factList)
{
	for (var facts = {}; factList.b; factList = factList.b) // WHILE_CONS
	{
		var entry = factList.a;

		var tag = entry.$;
		var key = entry.n;
		var value = entry.o;

		if (tag === 'a2')
		{
			(key === 'className')
				? _VirtualDom_addClass(facts, key, _Json_unwrap(value))
				: facts[key] = _Json_unwrap(value);

			continue;
		}

		var subFacts = facts[tag] || (facts[tag] = {});
		(tag === 'a3' && key === 'class')
			? _VirtualDom_addClass(subFacts, key, value)
			: subFacts[key] = value;
	}

	return facts;
}

function _VirtualDom_addClass(object, key, newClass)
{
	var classes = object[key];
	object[key] = classes ? classes + ' ' + newClass : newClass;
}



// RENDER


function _VirtualDom_render(vNode, eventNode)
{
	var tag = vNode.$;

	if (tag === 5)
	{
		return _VirtualDom_render(vNode.k || (vNode.k = vNode.m()), eventNode);
	}

	if (tag === 0)
	{
		return _VirtualDom_doc.createTextNode(vNode.a);
	}

	if (tag === 4)
	{
		var subNode = vNode.k;
		var tagger = vNode.j;

		while (subNode.$ === 4)
		{
			typeof tagger !== 'object'
				? tagger = [tagger, subNode.j]
				: tagger.push(subNode.j);

			subNode = subNode.k;
		}

		var subEventRoot = { j: tagger, p: eventNode };
		var domNode = _VirtualDom_render(subNode, subEventRoot);
		domNode.elm_event_node_ref = subEventRoot;
		return domNode;
	}

	if (tag === 3)
	{
		var domNode = vNode.h(vNode.g);
		_VirtualDom_applyFacts(domNode, eventNode, vNode.d);
		return domNode;
	}

	// at this point `tag` must be 1 or 2

	var domNode = vNode.f
		? _VirtualDom_doc.createElementNS(vNode.f, vNode.c)
		: _VirtualDom_doc.createElement(vNode.c);

	if (_VirtualDom_divertHrefToApp && vNode.c == 'a')
	{
		domNode.addEventListener('click', _VirtualDom_divertHrefToApp(domNode));
	}

	_VirtualDom_applyFacts(domNode, eventNode, vNode.d);

	for (var kids = vNode.e, i = 0; i < kids.length; i++)
	{
		_VirtualDom_appendChild(domNode, _VirtualDom_render(tag === 1 ? kids[i] : kids[i].b, eventNode));
	}

	return domNode;
}



// APPLY FACTS


function _VirtualDom_applyFacts(domNode, eventNode, facts)
{
	for (var key in facts)
	{
		var value = facts[key];

		key === 'a1'
			? _VirtualDom_applyStyles(domNode, value)
			:
		key === 'a0'
			? _VirtualDom_applyEvents(domNode, eventNode, value)
			:
		key === 'a3'
			? _VirtualDom_applyAttrs(domNode, value)
			:
		key === 'a4'
			? _VirtualDom_applyAttrsNS(domNode, value)
			:
		((key !== 'value' && key !== 'checked') || domNode[key] !== value) && (domNode[key] = value);
	}
}



// APPLY STYLES


function _VirtualDom_applyStyles(domNode, styles)
{
	var domNodeStyle = domNode.style;

	for (var key in styles)
	{
		domNodeStyle[key] = styles[key];
	}
}



// APPLY ATTRS


function _VirtualDom_applyAttrs(domNode, attrs)
{
	for (var key in attrs)
	{
		var value = attrs[key];
		typeof value !== 'undefined'
			? domNode.setAttribute(key, value)
			: domNode.removeAttribute(key);
	}
}



// APPLY NAMESPACED ATTRS


function _VirtualDom_applyAttrsNS(domNode, nsAttrs)
{
	for (var key in nsAttrs)
	{
		var pair = nsAttrs[key];
		var namespace = pair.f;
		var value = pair.o;

		typeof value !== 'undefined'
			? domNode.setAttributeNS(namespace, key, value)
			: domNode.removeAttributeNS(namespace, key);
	}
}



// APPLY EVENTS


function _VirtualDom_applyEvents(domNode, eventNode, events)
{
	var allCallbacks = domNode.elmFs || (domNode.elmFs = {});

	for (var key in events)
	{
		var newHandler = events[key];
		var oldCallback = allCallbacks[key];

		if (!newHandler)
		{
			domNode.removeEventListener(key, oldCallback);
			allCallbacks[key] = undefined;
			continue;
		}

		if (oldCallback)
		{
			var oldHandler = oldCallback.q;
			if (oldHandler.$ === newHandler.$)
			{
				oldCallback.q = newHandler;
				continue;
			}
			domNode.removeEventListener(key, oldCallback);
		}

		oldCallback = _VirtualDom_makeCallback(eventNode, newHandler);
		domNode.addEventListener(key, oldCallback,
			_VirtualDom_passiveSupported
			&& { passive: $elm$virtual_dom$VirtualDom$toHandlerInt(newHandler) < 2 }
		);
		allCallbacks[key] = oldCallback;
	}
}



// PASSIVE EVENTS


var _VirtualDom_passiveSupported;

try
{
	window.addEventListener('t', null, Object.defineProperty({}, 'passive', {
		get: function() { _VirtualDom_passiveSupported = true; }
	}));
}
catch(e) {}



// EVENT HANDLERS


function _VirtualDom_makeCallback(eventNode, initialHandler)
{
	function callback(event)
	{
		var handler = callback.q;
		var result = _Json_runHelp(handler.a, event);

		if (!$elm$core$Result$isOk(result))
		{
			return;
		}

		var tag = $elm$virtual_dom$VirtualDom$toHandlerInt(handler);

		// 0 = Normal
		// 1 = MayStopPropagation
		// 2 = MayPreventDefault
		// 3 = Custom

		var value = result.a;
		var message = !tag ? value : tag < 3 ? value.a : value.v;
		var stopPropagation = tag == 1 ? value.b : tag == 3 && value.ac;
		var currentEventNode = (
			stopPropagation && event.stopPropagation(),
			(tag == 2 ? value.b : tag == 3 && value._) && event.preventDefault(),
			eventNode
		);
		var tagger;
		var i;
		while (tagger = currentEventNode.j)
		{
			if (typeof tagger == 'function')
			{
				message = tagger(message);
			}
			else
			{
				for (var i = tagger.length; i--; )
				{
					message = tagger[i](message);
				}
			}
			currentEventNode = currentEventNode.p;
		}
		currentEventNode(message, stopPropagation); // stopPropagation implies isSync
	}

	callback.q = initialHandler;

	return callback;
}

function _VirtualDom_equalEvents(x, y)
{
	return x.$ == y.$ && _Json_equality(x.a, y.a);
}



// DIFF


// TODO: Should we do patches like in iOS?
//
// type Patch
//   = At Int Patch
//   | Batch (List Patch)
//   | Change ...
//
// How could it not be better?
//
function _VirtualDom_diff(x, y)
{
	var patches = [];
	_VirtualDom_diffHelp(x, y, patches, 0);
	return patches;
}


function _VirtualDom_pushPatch(patches, type, index, data)
{
	var patch = {
		$: type,
		r: index,
		s: data,
		t: undefined,
		u: undefined
	};
	patches.push(patch);
	return patch;
}


function _VirtualDom_diffHelp(x, y, patches, index)
{
	if (x === y)
	{
		return;
	}

	var xType = x.$;
	var yType = y.$;

	// Bail if you run into different types of nodes. Implies that the
	// structure has changed significantly and it's not worth a diff.
	if (xType !== yType)
	{
		if (xType === 1 && yType === 2)
		{
			y = _VirtualDom_dekey(y);
			yType = 1;
		}
		else
		{
			_VirtualDom_pushPatch(patches, 0, index, y);
			return;
		}
	}

	// Now we know that both nodes are the same $.
	switch (yType)
	{
		case 5:
			var xRefs = x.l;
			var yRefs = y.l;
			var i = xRefs.length;
			var same = i === yRefs.length;
			while (same && i--)
			{
				same = xRefs[i] === yRefs[i];
			}
			if (same)
			{
				y.k = x.k;
				return;
			}
			y.k = y.m();
			var subPatches = [];
			_VirtualDom_diffHelp(x.k, y.k, subPatches, 0);
			subPatches.length > 0 && _VirtualDom_pushPatch(patches, 1, index, subPatches);
			return;

		case 4:
			// gather nested taggers
			var xTaggers = x.j;
			var yTaggers = y.j;
			var nesting = false;

			var xSubNode = x.k;
			while (xSubNode.$ === 4)
			{
				nesting = true;

				typeof xTaggers !== 'object'
					? xTaggers = [xTaggers, xSubNode.j]
					: xTaggers.push(xSubNode.j);

				xSubNode = xSubNode.k;
			}

			var ySubNode = y.k;
			while (ySubNode.$ === 4)
			{
				nesting = true;

				typeof yTaggers !== 'object'
					? yTaggers = [yTaggers, ySubNode.j]
					: yTaggers.push(ySubNode.j);

				ySubNode = ySubNode.k;
			}

			// Just bail if different numbers of taggers. This implies the
			// structure of the virtual DOM has changed.
			if (nesting && xTaggers.length !== yTaggers.length)
			{
				_VirtualDom_pushPatch(patches, 0, index, y);
				return;
			}

			// check if taggers are "the same"
			if (nesting ? !_VirtualDom_pairwiseRefEqual(xTaggers, yTaggers) : xTaggers !== yTaggers)
			{
				_VirtualDom_pushPatch(patches, 2, index, yTaggers);
			}

			// diff everything below the taggers
			_VirtualDom_diffHelp(xSubNode, ySubNode, patches, index + 1);
			return;

		case 0:
			if (x.a !== y.a)
			{
				_VirtualDom_pushPatch(patches, 3, index, y.a);
			}
			return;

		case 1:
			_VirtualDom_diffNodes(x, y, patches, index, _VirtualDom_diffKids);
			return;

		case 2:
			_VirtualDom_diffNodes(x, y, patches, index, _VirtualDom_diffKeyedKids);
			return;

		case 3:
			if (x.h !== y.h)
			{
				_VirtualDom_pushPatch(patches, 0, index, y);
				return;
			}

			var factsDiff = _VirtualDom_diffFacts(x.d, y.d);
			factsDiff && _VirtualDom_pushPatch(patches, 4, index, factsDiff);

			var patch = y.i(x.g, y.g);
			patch && _VirtualDom_pushPatch(patches, 5, index, patch);

			return;
	}
}

// assumes the incoming arrays are the same length
function _VirtualDom_pairwiseRefEqual(as, bs)
{
	for (var i = 0; i < as.length; i++)
	{
		if (as[i] !== bs[i])
		{
			return false;
		}
	}

	return true;
}

function _VirtualDom_diffNodes(x, y, patches, index, diffKids)
{
	// Bail if obvious indicators have changed. Implies more serious
	// structural changes such that it's not worth it to diff.
	if (x.c !== y.c || x.f !== y.f)
	{
		_VirtualDom_pushPatch(patches, 0, index, y);
		return;
	}

	var factsDiff = _VirtualDom_diffFacts(x.d, y.d);
	factsDiff && _VirtualDom_pushPatch(patches, 4, index, factsDiff);

	diffKids(x, y, patches, index);
}



// DIFF FACTS


// TODO Instead of creating a new diff object, it's possible to just test if
// there *is* a diff. During the actual patch, do the diff again and make the
// modifications directly. This way, there's no new allocations. Worth it?
function _VirtualDom_diffFacts(x, y, category)
{
	var diff;

	// look for changes and removals
	for (var xKey in x)
	{
		if (xKey === 'a1' || xKey === 'a0' || xKey === 'a3' || xKey === 'a4')
		{
			var subDiff = _VirtualDom_diffFacts(x[xKey], y[xKey] || {}, xKey);
			if (subDiff)
			{
				diff = diff || {};
				diff[xKey] = subDiff;
			}
			continue;
		}

		// remove if not in the new facts
		if (!(xKey in y))
		{
			diff = diff || {};
			diff[xKey] =
				!category
					? (typeof x[xKey] === 'string' ? '' : null)
					:
				(category === 'a1')
					? ''
					:
				(category === 'a0' || category === 'a3')
					? undefined
					:
				{ f: x[xKey].f, o: undefined };

			continue;
		}

		var xValue = x[xKey];
		var yValue = y[xKey];

		// reference equal, so don't worry about it
		if (xValue === yValue && xKey !== 'value' && xKey !== 'checked'
			|| category === 'a0' && _VirtualDom_equalEvents(xValue, yValue))
		{
			continue;
		}

		diff = diff || {};
		diff[xKey] = yValue;
	}

	// add new stuff
	for (var yKey in y)
	{
		if (!(yKey in x))
		{
			diff = diff || {};
			diff[yKey] = y[yKey];
		}
	}

	return diff;
}



// DIFF KIDS


function _VirtualDom_diffKids(xParent, yParent, patches, index)
{
	var xKids = xParent.e;
	var yKids = yParent.e;

	var xLen = xKids.length;
	var yLen = yKids.length;

	// FIGURE OUT IF THERE ARE INSERTS OR REMOVALS

	if (xLen > yLen)
	{
		_VirtualDom_pushPatch(patches, 6, index, {
			v: yLen,
			i: xLen - yLen
		});
	}
	else if (xLen < yLen)
	{
		_VirtualDom_pushPatch(patches, 7, index, {
			v: xLen,
			e: yKids
		});
	}

	// PAIRWISE DIFF EVERYTHING ELSE

	for (var minLen = xLen < yLen ? xLen : yLen, i = 0; i < minLen; i++)
	{
		var xKid = xKids[i];
		_VirtualDom_diffHelp(xKid, yKids[i], patches, ++index);
		index += xKid.b || 0;
	}
}



// KEYED DIFF


function _VirtualDom_diffKeyedKids(xParent, yParent, patches, rootIndex)
{
	var localPatches = [];

	var changes = {}; // Dict String Entry
	var inserts = []; // Array { index : Int, entry : Entry }
	// type Entry = { tag : String, vnode : VNode, index : Int, data : _ }

	var xKids = xParent.e;
	var yKids = yParent.e;
	var xLen = xKids.length;
	var yLen = yKids.length;
	var xIndex = 0;
	var yIndex = 0;

	var index = rootIndex;

	while (xIndex < xLen && yIndex < yLen)
	{
		var x = xKids[xIndex];
		var y = yKids[yIndex];

		var xKey = x.a;
		var yKey = y.a;
		var xNode = x.b;
		var yNode = y.b;

		var newMatch = undefined;
		var oldMatch = undefined;

		// check if keys match

		if (xKey === yKey)
		{
			index++;
			_VirtualDom_diffHelp(xNode, yNode, localPatches, index);
			index += xNode.b || 0;

			xIndex++;
			yIndex++;
			continue;
		}

		// look ahead 1 to detect insertions and removals.

		var xNext = xKids[xIndex + 1];
		var yNext = yKids[yIndex + 1];

		if (xNext)
		{
			var xNextKey = xNext.a;
			var xNextNode = xNext.b;
			oldMatch = yKey === xNextKey;
		}

		if (yNext)
		{
			var yNextKey = yNext.a;
			var yNextNode = yNext.b;
			newMatch = xKey === yNextKey;
		}


		// swap x and y
		if (newMatch && oldMatch)
		{
			index++;
			_VirtualDom_diffHelp(xNode, yNextNode, localPatches, index);
			_VirtualDom_insertNode(changes, localPatches, xKey, yNode, yIndex, inserts);
			index += xNode.b || 0;

			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNextNode, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 2;
			continue;
		}

		// insert y
		if (newMatch)
		{
			index++;
			_VirtualDom_insertNode(changes, localPatches, yKey, yNode, yIndex, inserts);
			_VirtualDom_diffHelp(xNode, yNextNode, localPatches, index);
			index += xNode.b || 0;

			xIndex += 1;
			yIndex += 2;
			continue;
		}

		// remove x
		if (oldMatch)
		{
			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNode, index);
			index += xNode.b || 0;

			index++;
			_VirtualDom_diffHelp(xNextNode, yNode, localPatches, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 1;
			continue;
		}

		// remove x, insert y
		if (xNext && xNextKey === yNextKey)
		{
			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNode, index);
			_VirtualDom_insertNode(changes, localPatches, yKey, yNode, yIndex, inserts);
			index += xNode.b || 0;

			index++;
			_VirtualDom_diffHelp(xNextNode, yNextNode, localPatches, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 2;
			continue;
		}

		break;
	}

	// eat up any remaining nodes with removeNode and insertNode

	while (xIndex < xLen)
	{
		index++;
		var x = xKids[xIndex];
		var xNode = x.b;
		_VirtualDom_removeNode(changes, localPatches, x.a, xNode, index);
		index += xNode.b || 0;
		xIndex++;
	}

	while (yIndex < yLen)
	{
		var endInserts = endInserts || [];
		var y = yKids[yIndex];
		_VirtualDom_insertNode(changes, localPatches, y.a, y.b, undefined, endInserts);
		yIndex++;
	}

	if (localPatches.length > 0 || inserts.length > 0 || endInserts)
	{
		_VirtualDom_pushPatch(patches, 8, rootIndex, {
			w: localPatches,
			x: inserts,
			y: endInserts
		});
	}
}



// CHANGES FROM KEYED DIFF


var _VirtualDom_POSTFIX = '_elmW6BL';


function _VirtualDom_insertNode(changes, localPatches, key, vnode, yIndex, inserts)
{
	var entry = changes[key];

	// never seen this key before
	if (!entry)
	{
		entry = {
			c: 0,
			z: vnode,
			r: yIndex,
			s: undefined
		};

		inserts.push({ r: yIndex, A: entry });
		changes[key] = entry;

		return;
	}

	// this key was removed earlier, a match!
	if (entry.c === 1)
	{
		inserts.push({ r: yIndex, A: entry });

		entry.c = 2;
		var subPatches = [];
		_VirtualDom_diffHelp(entry.z, vnode, subPatches, entry.r);
		entry.r = yIndex;
		entry.s.s = {
			w: subPatches,
			A: entry
		};

		return;
	}

	// this key has already been inserted or moved, a duplicate!
	_VirtualDom_insertNode(changes, localPatches, key + _VirtualDom_POSTFIX, vnode, yIndex, inserts);
}


function _VirtualDom_removeNode(changes, localPatches, key, vnode, index)
{
	var entry = changes[key];

	// never seen this key before
	if (!entry)
	{
		var patch = _VirtualDom_pushPatch(localPatches, 9, index, undefined);

		changes[key] = {
			c: 1,
			z: vnode,
			r: index,
			s: patch
		};

		return;
	}

	// this key was inserted earlier, a match!
	if (entry.c === 0)
	{
		entry.c = 2;
		var subPatches = [];
		_VirtualDom_diffHelp(vnode, entry.z, subPatches, index);

		_VirtualDom_pushPatch(localPatches, 9, index, {
			w: subPatches,
			A: entry
		});

		return;
	}

	// this key has already been removed or moved, a duplicate!
	_VirtualDom_removeNode(changes, localPatches, key + _VirtualDom_POSTFIX, vnode, index);
}



// ADD DOM NODES
//
// Each DOM node has an "index" assigned in order of traversal. It is important
// to minimize our crawl over the actual DOM, so these indexes (along with the
// descendantsCount of virtual nodes) let us skip touching entire subtrees of
// the DOM if we know there are no patches there.


function _VirtualDom_addDomNodes(domNode, vNode, patches, eventNode)
{
	_VirtualDom_addDomNodesHelp(domNode, vNode, patches, 0, 0, vNode.b, eventNode);
}


// assumes `patches` is non-empty and indexes increase monotonically.
function _VirtualDom_addDomNodesHelp(domNode, vNode, patches, i, low, high, eventNode)
{
	var patch = patches[i];
	var index = patch.r;

	while (index === low)
	{
		var patchType = patch.$;

		if (patchType === 1)
		{
			_VirtualDom_addDomNodes(domNode, vNode.k, patch.s, eventNode);
		}
		else if (patchType === 8)
		{
			patch.t = domNode;
			patch.u = eventNode;

			var subPatches = patch.s.w;
			if (subPatches.length > 0)
			{
				_VirtualDom_addDomNodesHelp(domNode, vNode, subPatches, 0, low, high, eventNode);
			}
		}
		else if (patchType === 9)
		{
			patch.t = domNode;
			patch.u = eventNode;

			var data = patch.s;
			if (data)
			{
				data.A.s = domNode;
				var subPatches = data.w;
				if (subPatches.length > 0)
				{
					_VirtualDom_addDomNodesHelp(domNode, vNode, subPatches, 0, low, high, eventNode);
				}
			}
		}
		else
		{
			patch.t = domNode;
			patch.u = eventNode;
		}

		i++;

		if (!(patch = patches[i]) || (index = patch.r) > high)
		{
			return i;
		}
	}

	var tag = vNode.$;

	if (tag === 4)
	{
		var subNode = vNode.k;

		while (subNode.$ === 4)
		{
			subNode = subNode.k;
		}

		return _VirtualDom_addDomNodesHelp(domNode, subNode, patches, i, low + 1, high, domNode.elm_event_node_ref);
	}

	// tag must be 1 or 2 at this point

	var vKids = vNode.e;
	var childNodes = domNode.childNodes;
	for (var j = 0; j < vKids.length; j++)
	{
		low++;
		var vKid = tag === 1 ? vKids[j] : vKids[j].b;
		var nextLow = low + (vKid.b || 0);
		if (low <= index && index <= nextLow)
		{
			i = _VirtualDom_addDomNodesHelp(childNodes[j], vKid, patches, i, low, nextLow, eventNode);
			if (!(patch = patches[i]) || (index = patch.r) > high)
			{
				return i;
			}
		}
		low = nextLow;
	}
	return i;
}



// APPLY PATCHES


function _VirtualDom_applyPatches(rootDomNode, oldVirtualNode, patches, eventNode)
{
	if (patches.length === 0)
	{
		return rootDomNode;
	}

	_VirtualDom_addDomNodes(rootDomNode, oldVirtualNode, patches, eventNode);
	return _VirtualDom_applyPatchesHelp(rootDomNode, patches);
}

function _VirtualDom_applyPatchesHelp(rootDomNode, patches)
{
	for (var i = 0; i < patches.length; i++)
	{
		var patch = patches[i];
		var localDomNode = patch.t
		var newNode = _VirtualDom_applyPatch(localDomNode, patch);
		if (localDomNode === rootDomNode)
		{
			rootDomNode = newNode;
		}
	}
	return rootDomNode;
}

function _VirtualDom_applyPatch(domNode, patch)
{
	switch (patch.$)
	{
		case 0:
			return _VirtualDom_applyPatchRedraw(domNode, patch.s, patch.u);

		case 4:
			_VirtualDom_applyFacts(domNode, patch.u, patch.s);
			return domNode;

		case 3:
			domNode.replaceData(0, domNode.length, patch.s);
			return domNode;

		case 1:
			return _VirtualDom_applyPatchesHelp(domNode, patch.s);

		case 2:
			if (domNode.elm_event_node_ref)
			{
				domNode.elm_event_node_ref.j = patch.s;
			}
			else
			{
				domNode.elm_event_node_ref = { j: patch.s, p: patch.u };
			}
			return domNode;

		case 6:
			var data = patch.s;
			for (var i = 0; i < data.i; i++)
			{
				domNode.removeChild(domNode.childNodes[data.v]);
			}
			return domNode;

		case 7:
			var data = patch.s;
			var kids = data.e;
			var i = data.v;
			var theEnd = domNode.childNodes[i];
			for (; i < kids.length; i++)
			{
				domNode.insertBefore(_VirtualDom_render(kids[i], patch.u), theEnd);
			}
			return domNode;

		case 9:
			var data = patch.s;
			if (!data)
			{
				domNode.parentNode.removeChild(domNode);
				return domNode;
			}
			var entry = data.A;
			if (typeof entry.r !== 'undefined')
			{
				domNode.parentNode.removeChild(domNode);
			}
			entry.s = _VirtualDom_applyPatchesHelp(domNode, data.w);
			return domNode;

		case 8:
			return _VirtualDom_applyPatchReorder(domNode, patch);

		case 5:
			return patch.s(domNode);

		default:
			_Debug_crash(10); // 'Ran into an unknown patch!'
	}
}


function _VirtualDom_applyPatchRedraw(domNode, vNode, eventNode)
{
	var parentNode = domNode.parentNode;
	var newNode = _VirtualDom_render(vNode, eventNode);

	if (!newNode.elm_event_node_ref)
	{
		newNode.elm_event_node_ref = domNode.elm_event_node_ref;
	}

	if (parentNode && newNode !== domNode)
	{
		parentNode.replaceChild(newNode, domNode);
	}
	return newNode;
}


function _VirtualDom_applyPatchReorder(domNode, patch)
{
	var data = patch.s;

	// remove end inserts
	var frag = _VirtualDom_applyPatchReorderEndInsertsHelp(data.y, patch);

	// removals
	domNode = _VirtualDom_applyPatchesHelp(domNode, data.w);

	// inserts
	var inserts = data.x;
	for (var i = 0; i < inserts.length; i++)
	{
		var insert = inserts[i];
		var entry = insert.A;
		var node = entry.c === 2
			? entry.s
			: _VirtualDom_render(entry.z, patch.u);
		domNode.insertBefore(node, domNode.childNodes[insert.r]);
	}

	// add end inserts
	if (frag)
	{
		_VirtualDom_appendChild(domNode, frag);
	}

	return domNode;
}


function _VirtualDom_applyPatchReorderEndInsertsHelp(endInserts, patch)
{
	if (!endInserts)
	{
		return;
	}

	var frag = _VirtualDom_doc.createDocumentFragment();
	for (var i = 0; i < endInserts.length; i++)
	{
		var insert = endInserts[i];
		var entry = insert.A;
		_VirtualDom_appendChild(frag, entry.c === 2
			? entry.s
			: _VirtualDom_render(entry.z, patch.u)
		);
	}
	return frag;
}


function _VirtualDom_virtualize(node)
{
	// TEXT NODES

	if (node.nodeType === 3)
	{
		return _VirtualDom_text(node.textContent);
	}


	// WEIRD NODES

	if (node.nodeType !== 1)
	{
		return _VirtualDom_text('');
	}


	// ELEMENT NODES

	var attrList = _List_Nil;
	var attrs = node.attributes;
	for (var i = attrs.length; i--; )
	{
		var attr = attrs[i];
		var name = attr.name;
		var value = attr.value;
		attrList = _List_Cons( A2(_VirtualDom_attribute, name, value), attrList );
	}

	var tag = node.tagName.toLowerCase();
	var kidList = _List_Nil;
	var kids = node.childNodes;

	for (var i = kids.length; i--; )
	{
		kidList = _List_Cons(_VirtualDom_virtualize(kids[i]), kidList);
	}
	return A3(_VirtualDom_node, tag, attrList, kidList);
}

function _VirtualDom_dekey(keyedNode)
{
	var keyedKids = keyedNode.e;
	var len = keyedKids.length;
	var kids = new Array(len);
	for (var i = 0; i < len; i++)
	{
		kids[i] = keyedKids[i].b;
	}

	return {
		$: 1,
		c: keyedNode.c,
		d: keyedNode.d,
		e: kids,
		f: keyedNode.f,
		b: keyedNode.b
	};
}




// ELEMENT


var _Debugger_element;

var _Browser_element = _Debugger_element || F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.a7,
		impl.bC,
		impl.bz,
		function(sendToApp, initialModel) {
			var view = impl.bD;
			/**/
			var domNode = args['node'];
			//*/
			/**_UNUSED/
			var domNode = args && args['node'] ? args['node'] : _Debug_crash(0);
			//*/
			var currNode = _VirtualDom_virtualize(domNode);

			return _Browser_makeAnimator(initialModel, function(model)
			{
				var nextNode = view(model);
				var patches = _VirtualDom_diff(currNode, nextNode);
				domNode = _VirtualDom_applyPatches(domNode, currNode, patches, sendToApp);
				currNode = nextNode;
			});
		}
	);
});



// DOCUMENT


var _Debugger_document;

var _Browser_document = _Debugger_document || F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.a7,
		impl.bC,
		impl.bz,
		function(sendToApp, initialModel) {
			var divertHrefToApp = impl.aa && impl.aa(sendToApp)
			var view = impl.bD;
			var title = _VirtualDom_doc.title;
			var bodyNode = _VirtualDom_doc.body;
			var currNode = _VirtualDom_virtualize(bodyNode);
			return _Browser_makeAnimator(initialModel, function(model)
			{
				_VirtualDom_divertHrefToApp = divertHrefToApp;
				var doc = view(model);
				var nextNode = _VirtualDom_node('body')(_List_Nil)(doc.aV);
				var patches = _VirtualDom_diff(currNode, nextNode);
				bodyNode = _VirtualDom_applyPatches(bodyNode, currNode, patches, sendToApp);
				currNode = nextNode;
				_VirtualDom_divertHrefToApp = 0;
				(title !== doc.bB) && (_VirtualDom_doc.title = title = doc.bB);
			});
		}
	);
});



// ANIMATION


var _Browser_cancelAnimationFrame =
	typeof cancelAnimationFrame !== 'undefined'
		? cancelAnimationFrame
		: function(id) { clearTimeout(id); };

var _Browser_requestAnimationFrame =
	typeof requestAnimationFrame !== 'undefined'
		? requestAnimationFrame
		: function(callback) { return setTimeout(callback, 1000 / 60); };


function _Browser_makeAnimator(model, draw)
{
	draw(model);

	var state = 0;

	function updateIfNeeded()
	{
		state = state === 1
			? 0
			: ( _Browser_requestAnimationFrame(updateIfNeeded), draw(model), 1 );
	}

	return function(nextModel, isSync)
	{
		model = nextModel;

		isSync
			? ( draw(model),
				state === 2 && (state = 1)
				)
			: ( state === 0 && _Browser_requestAnimationFrame(updateIfNeeded),
				state = 2
				);
	};
}



// APPLICATION


function _Browser_application(impl)
{
	var onUrlChange = impl.bm;
	var onUrlRequest = impl.bn;
	var key = function() { key.a(onUrlChange(_Browser_getUrl())); };

	return _Browser_document({
		aa: function(sendToApp)
		{
			key.a = sendToApp;
			_Browser_window.addEventListener('popstate', key);
			_Browser_window.navigator.userAgent.indexOf('Trident') < 0 || _Browser_window.addEventListener('hashchange', key);

			return F2(function(domNode, event)
			{
				if (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.button < 1 && !domNode.target && !domNode.hasAttribute('download'))
				{
					event.preventDefault();
					var href = domNode.href;
					var curr = _Browser_getUrl();
					var next = $elm$url$Url$fromString(href).a;
					sendToApp(onUrlRequest(
						(next
							&& curr.aA === next.aA
							&& curr.ap === next.ap
							&& curr.ax.a === next.ax.a
						)
							? $elm$browser$Browser$Internal(next)
							: $elm$browser$Browser$External(href)
					));
				}
			});
		},
		a7: function(flags)
		{
			return A3(impl.a7, flags, _Browser_getUrl(), key);
		},
		bD: impl.bD,
		bC: impl.bC,
		bz: impl.bz
	});
}

function _Browser_getUrl()
{
	return $elm$url$Url$fromString(_VirtualDom_doc.location.href).a || _Debug_crash(1);
}

var _Browser_go = F2(function(key, n)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		n && history.go(n);
		key();
	}));
});

var _Browser_pushUrl = F2(function(key, url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		history.pushState({}, '', url);
		key();
	}));
});

var _Browser_replaceUrl = F2(function(key, url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		history.replaceState({}, '', url);
		key();
	}));
});



// GLOBAL EVENTS


var _Browser_fakeNode = { addEventListener: function() {}, removeEventListener: function() {} };
var _Browser_doc = typeof document !== 'undefined' ? document : _Browser_fakeNode;
var _Browser_window = typeof window !== 'undefined' ? window : _Browser_fakeNode;

var _Browser_on = F3(function(node, eventName, sendToSelf)
{
	return _Scheduler_spawn(_Scheduler_binding(function(callback)
	{
		function handler(event)	{ _Scheduler_rawSpawn(sendToSelf(event)); }
		node.addEventListener(eventName, handler, _VirtualDom_passiveSupported && { passive: true });
		return function() { node.removeEventListener(eventName, handler); };
	}));
});

var _Browser_decodeEvent = F2(function(decoder, event)
{
	var result = _Json_runHelp(decoder, event);
	return $elm$core$Result$isOk(result) ? $elm$core$Maybe$Just(result.a) : $elm$core$Maybe$Nothing;
});



// PAGE VISIBILITY


function _Browser_visibilityInfo()
{
	return (typeof _VirtualDom_doc.hidden !== 'undefined')
		? { a4: 'hidden', aX: 'visibilitychange' }
		:
	(typeof _VirtualDom_doc.mozHidden !== 'undefined')
		? { a4: 'mozHidden', aX: 'mozvisibilitychange' }
		:
	(typeof _VirtualDom_doc.msHidden !== 'undefined')
		? { a4: 'msHidden', aX: 'msvisibilitychange' }
		:
	(typeof _VirtualDom_doc.webkitHidden !== 'undefined')
		? { a4: 'webkitHidden', aX: 'webkitvisibilitychange' }
		: { a4: 'hidden', aX: 'visibilitychange' };
}



// ANIMATION FRAMES


function _Browser_rAF()
{
	return _Scheduler_binding(function(callback)
	{
		var id = _Browser_requestAnimationFrame(function() {
			callback(_Scheduler_succeed(Date.now()));
		});

		return function() {
			_Browser_cancelAnimationFrame(id);
		};
	});
}


function _Browser_now()
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(Date.now()));
	});
}



// DOM STUFF


function _Browser_withNode(id, doStuff)
{
	return _Scheduler_binding(function(callback)
	{
		_Browser_requestAnimationFrame(function() {
			var node = document.getElementById(id);
			callback(node
				? _Scheduler_succeed(doStuff(node))
				: _Scheduler_fail($elm$browser$Browser$Dom$NotFound(id))
			);
		});
	});
}


function _Browser_withWindow(doStuff)
{
	return _Scheduler_binding(function(callback)
	{
		_Browser_requestAnimationFrame(function() {
			callback(_Scheduler_succeed(doStuff()));
		});
	});
}


// FOCUS and BLUR


var _Browser_call = F2(function(functionName, id)
{
	return _Browser_withNode(id, function(node) {
		node[functionName]();
		return _Utils_Tuple0;
	});
});



// WINDOW VIEWPORT


function _Browser_getViewport()
{
	return {
		aH: _Browser_getScene(),
		aO: {
			aQ: _Browser_window.pageXOffset,
			aR: _Browser_window.pageYOffset,
			aP: _Browser_doc.documentElement.clientWidth,
			ao: _Browser_doc.documentElement.clientHeight
		}
	};
}

function _Browser_getScene()
{
	var body = _Browser_doc.body;
	var elem = _Browser_doc.documentElement;
	return {
		aP: Math.max(body.scrollWidth, body.offsetWidth, elem.scrollWidth, elem.offsetWidth, elem.clientWidth),
		ao: Math.max(body.scrollHeight, body.offsetHeight, elem.scrollHeight, elem.offsetHeight, elem.clientHeight)
	};
}

var _Browser_setViewport = F2(function(x, y)
{
	return _Browser_withWindow(function()
	{
		_Browser_window.scroll(x, y);
		return _Utils_Tuple0;
	});
});



// ELEMENT VIEWPORT


function _Browser_getViewportOf(id)
{
	return _Browser_withNode(id, function(node)
	{
		return {
			aH: {
				aP: node.scrollWidth,
				ao: node.scrollHeight
			},
			aO: {
				aQ: node.scrollLeft,
				aR: node.scrollTop,
				aP: node.clientWidth,
				ao: node.clientHeight
			}
		};
	});
}


var _Browser_setViewportOf = F3(function(id, x, y)
{
	return _Browser_withNode(id, function(node)
	{
		node.scrollLeft = x;
		node.scrollTop = y;
		return _Utils_Tuple0;
	});
});



// ELEMENT


function _Browser_getElement(id)
{
	return _Browser_withNode(id, function(node)
	{
		var rect = node.getBoundingClientRect();
		var x = _Browser_window.pageXOffset;
		var y = _Browser_window.pageYOffset;
		return {
			aH: _Browser_getScene(),
			aO: {
				aQ: x,
				aR: y,
				aP: _Browser_doc.documentElement.clientWidth,
				ao: _Browser_doc.documentElement.clientHeight
			},
			a$: {
				aQ: x + rect.left,
				aR: y + rect.top,
				aP: rect.width,
				ao: rect.height
			}
		};
	});
}



// LOAD and RELOAD


function _Browser_reload(skipCache)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function(callback)
	{
		_VirtualDom_doc.location.reload(skipCache);
	}));
}

function _Browser_load(url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function(callback)
	{
		try
		{
			_Browser_window.location = url;
		}
		catch(err)
		{
			// Only Firefox can throw a NS_ERROR_MALFORMED_URI exception here.
			// Other browsers reload the page, so let's be consistent about that.
			_VirtualDom_doc.location.reload(false);
		}
	}));
}



// SEND REQUEST

var _Http_toTask = F3(function(router, toTask, request)
{
	return _Scheduler_binding(function(callback)
	{
		function done(response) {
			callback(toTask(request.W.a(response)));
		}

		var xhr = new XMLHttpRequest();
		xhr.addEventListener('error', function() { done($elm$http$Http$NetworkError_); });
		xhr.addEventListener('timeout', function() { done($elm$http$Http$Timeout_); });
		xhr.addEventListener('load', function() { done(_Http_toResponse(request.W.b, xhr)); });
		$elm$core$Maybe$isJust(request.aN) && _Http_track(router, xhr, request.aN.a);

		try {
			xhr.open(request.be, request.ad, true);
		} catch (e) {
			return done($elm$http$Http$BadUrl_(request.ad));
		}

		_Http_configureRequest(xhr, request);

		request.aV.a && xhr.setRequestHeader('Content-Type', request.aV.a);
		xhr.send(request.aV.b);

		return function() { xhr.c = true; xhr.abort(); };
	});
});


// CONFIGURE

function _Http_configureRequest(xhr, request)
{
	for (var headers = request.an; headers.b; headers = headers.b) // WHILE_CONS
	{
		xhr.setRequestHeader(headers.a.a, headers.a.b);
	}
	xhr.timeout = request.bA.a || 0;
	xhr.responseType = request.W.d;
	xhr.withCredentials = request.aT;
}


// RESPONSES

function _Http_toResponse(toBody, xhr)
{
	return A2(
		200 <= xhr.status && xhr.status < 300 ? $elm$http$Http$GoodStatus_ : $elm$http$Http$BadStatus_,
		_Http_toMetadata(xhr),
		toBody(xhr.response)
	);
}


// METADATA

function _Http_toMetadata(xhr)
{
	return {
		ad: xhr.responseURL,
		bw: xhr.status,
		bx: xhr.statusText,
		an: _Http_parseHeaders(xhr.getAllResponseHeaders())
	};
}


// HEADERS

function _Http_parseHeaders(rawHeaders)
{
	if (!rawHeaders)
	{
		return $elm$core$Dict$empty;
	}

	var headers = $elm$core$Dict$empty;
	var headerPairs = rawHeaders.split('\r\n');
	for (var i = headerPairs.length; i--; )
	{
		var headerPair = headerPairs[i];
		var index = headerPair.indexOf(': ');
		if (index > 0)
		{
			var key = headerPair.substring(0, index);
			var value = headerPair.substring(index + 2);

			headers = A3($elm$core$Dict$update, key, function(oldValue) {
				return $elm$core$Maybe$Just($elm$core$Maybe$isJust(oldValue)
					? value + ', ' + oldValue.a
					: value
				);
			}, headers);
		}
	}
	return headers;
}


// EXPECT

var _Http_expect = F3(function(type, toBody, toValue)
{
	return {
		$: 0,
		d: type,
		b: toBody,
		a: toValue
	};
});

var _Http_mapExpect = F2(function(func, expect)
{
	return {
		$: 0,
		d: expect.d,
		b: expect.b,
		a: function(x) { return func(expect.a(x)); }
	};
});

function _Http_toDataView(arrayBuffer)
{
	return new DataView(arrayBuffer);
}


// BODY and PARTS

var _Http_emptyBody = { $: 0 };
var _Http_pair = F2(function(a, b) { return { $: 0, a: a, b: b }; });

function _Http_toFormData(parts)
{
	for (var formData = new FormData(); parts.b; parts = parts.b) // WHILE_CONS
	{
		var part = parts.a;
		formData.append(part.a, part.b);
	}
	return formData;
}

var _Http_bytesToBlob = F2(function(mime, bytes)
{
	return new Blob([bytes], { type: mime });
});


// PROGRESS

function _Http_track(router, xhr, tracker)
{
	// TODO check out lengthComputable on loadstart event

	xhr.upload.addEventListener('progress', function(event) {
		if (xhr.c) { return; }
		_Scheduler_rawSpawn(A2($elm$core$Platform$sendToSelf, router, _Utils_Tuple2(tracker, $elm$http$Http$Sending({
			bu: event.loaded,
			aI: event.total
		}))));
	});
	xhr.addEventListener('progress', function(event) {
		if (xhr.c) { return; }
		_Scheduler_rawSpawn(A2($elm$core$Platform$sendToSelf, router, _Utils_Tuple2(tracker, $elm$http$Http$Receiving({
			br: event.loaded,
			aI: event.lengthComputable ? $elm$core$Maybe$Just(event.total) : $elm$core$Maybe$Nothing
		}))));
	});
}

function _Url_percentEncode(string)
{
	return encodeURIComponent(string);
}

function _Url_percentDecode(string)
{
	try
	{
		return $elm$core$Maybe$Just(decodeURIComponent(string));
	}
	catch (e)
	{
		return $elm$core$Maybe$Nothing;
	}
}

// CREATE

var _Regex_never = /.^/;

var _Regex_fromStringWith = F2(function(options, string)
{
	var flags = 'g';
	if (options.bf) { flags += 'm'; }
	if (options.aW) { flags += 'i'; }

	try
	{
		return $elm$core$Maybe$Just(new RegExp(string, flags));
	}
	catch(error)
	{
		return $elm$core$Maybe$Nothing;
	}
});


// USE

var _Regex_contains = F2(function(re, string)
{
	return string.match(re) !== null;
});


var _Regex_findAtMost = F3(function(n, re, str)
{
	var out = [];
	var number = 0;
	var string = str;
	var lastIndex = re.lastIndex;
	var prevLastIndex = -1;
	var result;
	while (number++ < n && (result = re.exec(string)))
	{
		if (prevLastIndex == re.lastIndex) break;
		var i = result.length - 1;
		var subs = new Array(i);
		while (i > 0)
		{
			var submatch = result[i];
			subs[--i] = submatch
				? $elm$core$Maybe$Just(submatch)
				: $elm$core$Maybe$Nothing;
		}
		out.push(A4($elm$regex$Regex$Match, result[0], result.index, number, _List_fromArray(subs)));
		prevLastIndex = re.lastIndex;
	}
	re.lastIndex = lastIndex;
	return _List_fromArray(out);
});


var _Regex_replaceAtMost = F4(function(n, re, replacer, string)
{
	var count = 0;
	function jsReplacer(match)
	{
		if (count++ >= n)
		{
			return match;
		}
		var i = arguments.length - 3;
		var submatches = new Array(i);
		while (i > 0)
		{
			var submatch = arguments[i];
			submatches[--i] = submatch
				? $elm$core$Maybe$Just(submatch)
				: $elm$core$Maybe$Nothing;
		}
		return replacer(A4($elm$regex$Regex$Match, match, arguments[arguments.length - 2], count, _List_fromArray(submatches)));
	}
	return string.replace(re, jsReplacer);
});

var _Regex_splitAtMost = F3(function(n, re, str)
{
	var string = str;
	var out = [];
	var start = re.lastIndex;
	var restoreLastIndex = re.lastIndex;
	while (n--)
	{
		var result = re.exec(string);
		if (!result) break;
		out.push(string.slice(start, result.index));
		start = re.lastIndex;
	}
	out.push(string.slice(start));
	re.lastIndex = restoreLastIndex;
	return _List_fromArray(out);
});

var _Regex_infinity = Infinity;
var $author$project$Main$CopyOverrides = {$: 7};
var $author$project$Main$CycleMaxTier = {$: 5};
var $author$project$Main$Hover = function (a) {
	return {$: 2, a: a};
};
var $author$project$Main$Search = function (a) {
	return {$: 3, a: a};
};
var $author$project$Main$Select = function (a) {
	return {$: 0, a: a};
};
var $author$project$Main$SetQuality = function (a) {
	return {$: 6, a: a};
};
var $author$project$Main$Step = function (a) {
	return {$: 1, a: a};
};
var $author$project$Main$ToggleNativeCoatSize = {$: 4};
var $elm$core$Basics$EQ = 1;
var $elm$core$Basics$GT = 2;
var $elm$core$Basics$LT = 0;
var $elm$core$List$cons = _List_cons;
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
		if (!builder.f) {
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.h),
				$elm$core$Array$shiftStep,
				$elm$core$Elm$JsArray$empty,
				builder.h);
		} else {
			var treeLen = builder.f * $elm$core$Array$branchFactor;
			var depth = $elm$core$Basics$floor(
				A2($elm$core$Basics$logBase, $elm$core$Array$branchFactor, treeLen - 1));
			var correctNodeList = reverseNodeList ? $elm$core$List$reverse(builder.i) : builder.i;
			var tree = A2($elm$core$Array$treeFromBuilder, correctNodeList, builder.f);
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.h) + treeLen,
				A2($elm$core$Basics$max, 5, depth * $elm$core$Array$shiftStep),
				tree,
				builder.h);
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
					{i: nodeList, f: (len / $elm$core$Array$branchFactor) | 0, h: tail});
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
var $elm$json$Json$Decode$map = _Json_map1;
var $elm$json$Json$Decode$map2 = _Json_map2;
var $elm$json$Json$Decode$succeed = _Json_succeed;
var $elm$virtual_dom$VirtualDom$toHandlerInt = function (handler) {
	switch (handler.$) {
		case 0:
			return 0;
		case 1:
			return 1;
		case 2:
			return 2;
		default:
			return 3;
	}
};
var $elm$browser$Browser$External = function (a) {
	return {$: 1, a: a};
};
var $elm$browser$Browser$Internal = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Basics$identity = function (x) {
	return x;
};
var $elm$browser$Browser$Dom$NotFound = $elm$core$Basics$identity;
var $elm$url$Url$Http = 0;
var $elm$url$Url$Https = 1;
var $elm$url$Url$Url = F6(
	function (protocol, host, port_, path, query, fragment) {
		return {am: fragment, ap: host, au: path, ax: port_, aA: protocol, aB: query};
	});
var $elm$core$String$contains = _String_contains;
var $elm$core$String$length = _String_length;
var $elm$core$String$slice = _String_slice;
var $elm$core$String$dropLeft = F2(
	function (n, string) {
		return (n < 1) ? string : A3(
			$elm$core$String$slice,
			n,
			$elm$core$String$length(string),
			string);
	});
var $elm$core$String$indexes = _String_indexes;
var $elm$core$String$isEmpty = function (string) {
	return string === '';
};
var $elm$core$String$left = F2(
	function (n, string) {
		return (n < 1) ? '' : A3($elm$core$String$slice, 0, n, string);
	});
var $elm$core$String$toInt = _String_toInt;
var $elm$url$Url$chompBeforePath = F5(
	function (protocol, path, params, frag, str) {
		if ($elm$core$String$isEmpty(str) || A2($elm$core$String$contains, '@', str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, ':', str);
			if (!_v0.b) {
				return $elm$core$Maybe$Just(
					A6($elm$url$Url$Url, protocol, str, $elm$core$Maybe$Nothing, path, params, frag));
			} else {
				if (!_v0.b.b) {
					var i = _v0.a;
					var _v1 = $elm$core$String$toInt(
						A2($elm$core$String$dropLeft, i + 1, str));
					if (_v1.$ === 1) {
						return $elm$core$Maybe$Nothing;
					} else {
						var port_ = _v1;
						return $elm$core$Maybe$Just(
							A6(
								$elm$url$Url$Url,
								protocol,
								A2($elm$core$String$left, i, str),
								port_,
								path,
								params,
								frag));
					}
				} else {
					return $elm$core$Maybe$Nothing;
				}
			}
		}
	});
var $elm$url$Url$chompBeforeQuery = F4(
	function (protocol, params, frag, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '/', str);
			if (!_v0.b) {
				return A5($elm$url$Url$chompBeforePath, protocol, '/', params, frag, str);
			} else {
				var i = _v0.a;
				return A5(
					$elm$url$Url$chompBeforePath,
					protocol,
					A2($elm$core$String$dropLeft, i, str),
					params,
					frag,
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$url$Url$chompBeforeFragment = F3(
	function (protocol, frag, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '?', str);
			if (!_v0.b) {
				return A4($elm$url$Url$chompBeforeQuery, protocol, $elm$core$Maybe$Nothing, frag, str);
			} else {
				var i = _v0.a;
				return A4(
					$elm$url$Url$chompBeforeQuery,
					protocol,
					$elm$core$Maybe$Just(
						A2($elm$core$String$dropLeft, i + 1, str)),
					frag,
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$url$Url$chompAfterProtocol = F2(
	function (protocol, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '#', str);
			if (!_v0.b) {
				return A3($elm$url$Url$chompBeforeFragment, protocol, $elm$core$Maybe$Nothing, str);
			} else {
				var i = _v0.a;
				return A3(
					$elm$url$Url$chompBeforeFragment,
					protocol,
					$elm$core$Maybe$Just(
						A2($elm$core$String$dropLeft, i + 1, str)),
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$core$String$startsWith = _String_startsWith;
var $elm$url$Url$fromString = function (str) {
	return A2($elm$core$String$startsWith, 'http://', str) ? A2(
		$elm$url$Url$chompAfterProtocol,
		0,
		A2($elm$core$String$dropLeft, 7, str)) : (A2($elm$core$String$startsWith, 'https://', str) ? A2(
		$elm$url$Url$chompAfterProtocol,
		1,
		A2($elm$core$String$dropLeft, 8, str)) : $elm$core$Maybe$Nothing);
};
var $elm$core$Basics$never = function (_v0) {
	never:
	while (true) {
		var nvr = _v0;
		var $temp$_v0 = nvr;
		_v0 = $temp$_v0;
		continue never;
	}
};
var $elm$core$Task$Perform = $elm$core$Basics$identity;
var $elm$core$Task$succeed = _Scheduler_succeed;
var $elm$core$Task$init = $elm$core$Task$succeed(0);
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
var $elm$core$Task$andThen = _Scheduler_andThen;
var $elm$core$Task$map = F2(
	function (func, taskA) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return $elm$core$Task$succeed(
					func(a));
			},
			taskA);
	});
var $elm$core$Task$map2 = F3(
	function (func, taskA, taskB) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return A2(
					$elm$core$Task$andThen,
					function (b) {
						return $elm$core$Task$succeed(
							A2(func, a, b));
					},
					taskB);
			},
			taskA);
	});
var $elm$core$Task$sequence = function (tasks) {
	return A3(
		$elm$core$List$foldr,
		$elm$core$Task$map2($elm$core$List$cons),
		$elm$core$Task$succeed(_List_Nil),
		tasks);
};
var $elm$core$Platform$sendToApp = _Platform_sendToApp;
var $elm$core$Task$spawnCmd = F2(
	function (router, _v0) {
		var task = _v0;
		return _Scheduler_spawn(
			A2(
				$elm$core$Task$andThen,
				$elm$core$Platform$sendToApp(router),
				task));
	});
var $elm$core$Task$onEffects = F3(
	function (router, commands, state) {
		return A2(
			$elm$core$Task$map,
			function (_v0) {
				return 0;
			},
			$elm$core$Task$sequence(
				A2(
					$elm$core$List$map,
					$elm$core$Task$spawnCmd(router),
					commands)));
	});
var $elm$core$Task$onSelfMsg = F3(
	function (_v0, _v1, _v2) {
		return $elm$core$Task$succeed(0);
	});
var $elm$core$Task$cmdMap = F2(
	function (tagger, _v0) {
		var task = _v0;
		return A2($elm$core$Task$map, tagger, task);
	});
_Platform_effectManagers['Task'] = _Platform_createManager($elm$core$Task$init, $elm$core$Task$onEffects, $elm$core$Task$onSelfMsg, $elm$core$Task$cmdMap);
var $elm$core$Task$command = _Platform_leaf('Task');
var $elm$core$Task$perform = F2(
	function (toMessage, task) {
		return $elm$core$Task$command(
			A2($elm$core$Task$map, toMessage, task));
	});
var $elm$browser$Browser$element = _Browser_element;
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
var $elm$core$String$replace = F3(
	function (before, after, string) {
		return A2(
			$elm$core$String$join,
			after,
			A2($elm$core$String$split, before, string));
	});
var $elm$core$String$toLower = _String_toLower;
var $elm$core$String$trim = _String_trim;
var $author$project$Types$normalizeSlovak = function (str) {
	var diacritics = _List_fromArray(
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
		]);
	return A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, acc) {
				var a = _v0.a;
				var b = _v0.b;
				return A3($elm$core$String$replace, a, b, acc);
			}),
		$elm$core$String$toLower(
			$elm$core$String$trim(str)),
		diacritics);
};
var $author$project$Filter$placeRank = function (p) {
	var _v0 = p.S;
	_v0$5:
	while (true) {
		if (!_v0.$) {
			switch (_v0.a) {
				case 'good':
					return 1;
				case 'medium':
					return 2;
				case 'low':
					return 3;
				case 'verylow':
					return 4;
				case 'noisy':
					return 5;
				default:
					break _v0$5;
			}
		} else {
			break _v0$5;
		}
	}
	return 6;
};
var $author$project$Filter$filteredPlaces = function (m) {
	var q = $author$project$Types$normalizeSlovak(m.bt);
	var base = (m.ar < 6) ? A2(
		$elm$core$List$filter,
		function (p) {
			return _Utils_cmp(
				$author$project$Filter$placeRank(p),
				m.ar) < 1;
		},
		m.aw) : m.aw;
	return (q === '') ? base : A2(
		$elm$core$List$filter,
		function (p) {
			return A2(
				$elm$core$String$contains,
				q,
				$author$project$Types$normalizeSlovak(p.T)) || A2(
				$elm$core$String$contains,
				q,
				$author$project$Types$normalizeSlovak(p.aC));
		},
		base);
};
var $author$project$Types$Place = function (name) {
	return function (region) {
		return function (lat) {
			return function (lon) {
				return function (file) {
					return function (flagFile) {
						return function (wikiUrl) {
							return function (isTown) {
								return function (tier) {
									return function (localPath) {
										return function (fallbackDataUri) {
											return function (idNositel) {
												return function (coatQuality) {
													return {S: coatQuality, a2: fallbackDataUri, al: file, X: flagFile, a: idNositel, a9: isTown, ba: lat, bb: localPath, bc: lon, T: name, aC: region, aM: tier, bE: wikiUrl};
												};
											};
										};
									};
								};
							};
						};
					};
				};
			};
		};
	};
};
var $author$project$AllPlaces$p = F9(
	function (name, region, lat, lon, file, flagFile, tier, localPath, qual) {
		return $author$project$Types$Place(name)(region)(lat)(lon)(file)(flagFile)($elm$core$Maybe$Nothing)(false)(tier)(localPath)($elm$core$Maybe$Nothing)($elm$core$Maybe$Nothing)(qual);
	});
var $author$project$AllPlaces$allPlaces = _List_fromArray(
	[
		A9(
		$author$project$AllPlaces$p,
		'Zubrohlava',
		'Slovensko',
		49.444144444,
		19.511544444,
		'',
		'Zubrohlava-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zubrohlava.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zuberec',
		'Slovensko',
		49.258611111,
		19.612777777,
		'',
		'Zuberec-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zuberec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Popudinské Močidľany',
		'Slovensko',
		48.785,
		17.2194,
		'',
		'Popudinske%20mocidlany-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/popudinske-mocidlany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Súča',
		'Slovensko',
		48.95833333,
		18.03055556,
		'',
		'Dolna%20suca-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-suca.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pobedim',
		'Slovensko',
		48.65138889,
		17.80277778,
		'',
		'Pobedim-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pobedim.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplínske Hámre',
		'Slovensko',
		48.951944444,
		22.1525,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zacharovce',
		'Slovensko',
		48.406111111,
		20.053611111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zlatná na Ostrove',
		'Slovensko',
		47.77055556,
		17.97138889,
		'',
		'Zlatna%20na%20ostrove-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zlatna-na-ostrove.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Zeleneč',
		'Slovensko',
		48.33111111,
		17.595,
		'Zelenec%20erb.jpg',
		'Zelenec-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zelenec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Slemence',
		'Slovensko',
		48.511111111,
		22.154166666,
		'',
		'Velke%20slemence-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-slemence.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kunerad',
		'Slovensko',
		49.09916667,
		18.71055556,
		'',
		'Kunerad-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Komárno',
		'Slovensko',
		47.763333333,
		18.128333333,
		'Coat%20of%20Arms%20of%20Kom%C3%A1rno.svg',
		'Komarno-komarno-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/komarno.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Zábiedovo',
		'Slovensko',
		49.320833,
		19.608333,
		'',
		'Zabiedovo-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zabiedovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lysá pod Makytou',
		'Slovensko',
		49.19722222,
		18.19527778,
		'',
		'Lysa%20pod%20makytou-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Iliašovce',
		'Slovensko',
		48.9925,
		20.52555556,
		'',
		'Iliasovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/iliasovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Drahňov',
		'Slovensko',
		48.591666666,
		21.966666666,
		'',
		'Drahnov-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drahnov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Turzovka',
		'Slovensko',
		49.405,
		18.625277777,
		'Coat%20of%20Arms%20of%20Turzovka.svg',
		'Turzovka-cadca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/turzovka.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubietová',
		'Slovensko',
		48.75,
		19.36666667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lubietova.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rajecké Teplice',
		'Slovensko',
		49.133333333,
		18.683333333,
		'Coat%20of%20Arms%20of%20Rajeck%C3%A9%20Teplice.svg',
		'Rajecke%20teplice-zilina-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/rajecke-teplice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Zliechov',
		'Slovensko',
		48.94972222,
		18.43083333,
		'',
		'Zliechov-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zliechov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Gaboltov',
		'Slovensko',
		49.365,
		21.1425,
		'',
		'Gaboltov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gaboltov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zombor',
		'Slovensko',
		48.135555555,
		19.448055555,
		'',
		'Zombor-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pavčina Lehota',
		'Slovensko',
		49.0332,
		19.5634,
		'',
		'Pavcina%20lehota-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pavcina-lehota.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Šaštín-Stráže',
		'Slovensko',
		48.635,
		17.14,
		'Coat%20of%20arms%20of%20%C5%A0a%C5%A1t%C3%ADn-Str%C3%A1%C5%BEe.png',
		'Sastin-straze-senica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zohor',
		'Slovensko',
		48.317222222,
		16.983055555,
		'SVK%20Zohor%20COA.jpg',
		'Zohor-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zohor.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mokroluh',
		'Slovensko',
		49.308333,
		21.213889,
		'',
		'Mokroluh-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Hutka',
		'Slovensko',
		48.66666667,
		21.36666667,
		'',
		'Nizna%20hutka-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-hutka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kojatice',
		'Slovensko',
		49,
		21.13,
		'Kojatice%20Erb.gif',
		'Kojatice-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zlaté Moravce',
		'Slovensko',
		48.378055555,
		18.396388888,
		'Coat%20of%20Arms%20of%20Zlate%20Moravce.png',
		'Zlate%20moravce-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Potôň',
		'Slovensko',
		48.033333333,
		17.483333333,
		'',
		'Horna%20poton-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horna-poton.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Zemianska Olča',
		'Slovensko',
		47.808779,
		17.864652,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemianska-olca.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Petrova Ves',
		'Slovensko',
		48.72083333,
		17.16083333,
		'',
		'Petrova%20ves-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/petrova-ves.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Turčianske Teplice',
		'Slovensko',
		48.858888888,
		18.863611111,
		'Coat%20of%20Arms%20of%20Tur%C4%8Dianske%20Teplice.svg',
		'Turcianske%20teplice-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/turcianske-teplice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Teplička',
		'Slovensko',
		48.966388888,
		20.088888888,
		'',
		'Liptovska%20teplicka-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovska-teplicka.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Varechovce',
		'Slovensko',
		49.225,
		21.806388888,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/varechovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Koláre',
		'Slovensko',
		48.069444,
		19.245833,
		'',
		'Kolare-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kolare.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Jasenovce',
		'Slovensko',
		48.995278,
		21.745556,
		'',
		'Jasenovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jasenovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Konská',
		'Slovensko',
		49.11388889,
		18.67777778,
		'',
		'Konska-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/konska.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zbehy',
		'Slovensko',
		48.363055555,
		18.019166666,
		'',
		'Zbehy-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Selce',
		'Slovensko',
		48.76388889,
		19.20416667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/selce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Sebechleby',
		'Slovensko',
		48.27527778,
		18.95305556,
		'',
		'Sebechleby-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zemné',
		'Slovensko',
		47.99027778,
		17.99583333,
		'',
		'Zemne-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Brzotín',
		'Slovensko',
		48.63333333,
		20.5,
		'',
		'Brzotin-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brzotin.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zlatno',
		'Slovensko',
		48.465,
		18.31138889,
		'',
		'Zlatno-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zlatá Baňa',
		'Slovensko',
		48.95111111,
		21.41694444,
		'',
		'Zlata%20bana-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zlata-bana.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Svätý Kríž',
		'Slovensko',
		49.05222222,
		19.53472222,
		'Coat%20of%20Arms%20of%20Sv%C3%A4t%C3%BD%20Kr%C3%AD%C5%BE.svg',
		'Svaty%20kriz-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svaty-kriz.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Medzev',
		'Slovensko',
		48.700277777,
		20.892777777,
		'Metzenseifen%20Coat%20of%20Arms.svg',
		'Medzev-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/medzev.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Zavar',
		'Slovensko',
		48.350555555,
		17.672777777,
		'Coat%20of%20arms%20of%20Zavar.png',
		'Zavar-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zavar.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Moravský Svätý Ján',
		'Slovensko',
		48.589344444,
		17.000130555,
		'',
		'Moravsky%20svaty%20jan-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/moravsky-svaty-jan.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Zlaté Klasy',
		'Slovensko',
		48.116667,
		17.416667,
		'',
		'Zlate%20klasy-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zubák',
		'Slovensko',
		49.15,
		18.216667,
		'',
		'Zubak-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zborov',
		'Slovensko',
		49.37222222,
		21.31527778,
		'',
		'Zborov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zborov.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Slivník',
		'Slovensko',
		49.118333333,
		21.258888888,
		'',
		'Maly%20slivnik-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Vestenice',
		'Slovensko',
		48.704,
		18.3961,
		'',
		'Dolne%20vestenice-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čierna nad Tisou',
		'Slovensko',
		48.41704,
		22.08865,
		'Coat%20of%20Arms%20of%20%C4%8Cierna%20nad%20Tisou.svg',
		'Cierna%20nad%20tisou-trebisov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/cierna-nad-tisou.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Plevník-Drienové',
		'Slovensko',
		49.17,
		18.49361111,
		'',
		'Plevnik-drienove-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plevnik-drienove.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kalinkovo',
		'Slovensko',
		48.05916667,
		17.25166667,
		'Kalinkovo%2006.jpg',
		'Kalinkovo-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalinkovo.jpg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Višňové',
		'Slovensko',
		48.72555556,
		17.75277778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zemianske Kostoľany',
		'Slovensko',
		48.68416667,
		18.52444444,
		'',
		'Zemianske%20kostolany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemianske-kostolany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Banská Štiavnica',
		'Slovensko',
		48.458611111,
		18.893055555,
		'Coat%20of%20Arms%20of%20Bansk%C3%A1%20%C5%A0tiavnica.svg',
		'Banska%20stiavnica-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/banska-stiavnica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Biel',
		'Slovensko',
		48.21638889,
		17.35833333,
		'',
		'Velky%20biel-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-biel.svg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Baláže',
		'Slovensko',
		48.81388889,
		19.19444444,
		'',
		'Balaze-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/balaze.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhá nad Váhom',
		'Slovensko',
		48.17222222,
		17.86027778,
		'',
		'Dlha%20nad%20vahom-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dlha-nad-vahom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplínske Hradište',
		'Slovensko',
		48.58333333,
		21.73611111,
		'',
		'Zemplinske%20hradiste-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemplinske-hradiste.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplín',
		'Slovensko',
		48.441667,
		21.813889,
		'',
		'Zemplin-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemplin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Michaľany',
		'Slovensko',
		48.50555556,
		21.61388889,
		'',
		'Michalany-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/michalany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kokava nad Rimavicou',
		'Slovensko',
		48.570277777,
		19.841388888,
		'Coat%20of%20arms%20of%20Kokava%20nad%20Rimavicou.png',
		'Kokava%20nad%20rimavicou-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rakša',
		'Slovensko',
		48.881697222,
		18.882575,
		'',
		'Raksa-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pusté Čemerné',
		'Slovensko',
		48.841111111,
		21.817222222,
		'',
		'Puste%20cemerne-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Prievidza',
		'Slovensko',
		48.771388888,
		18.624166666,
		'Coat%20of%20Arms%20of%20Prievidza.svg',
		'Prievidza-prievidza-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/prievidza.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Plešivec',
		'Slovensko',
		48.547222,
		20.402778,
		'Coat%20of%20Arms%20of%20Ple%C5%A1ivec.svg',
		'Plesivec-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plesivec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Plavecký Štvrtok',
		'Slovensko',
		48.37527778,
		16.99611111,
		'',
		'Plavecky%20stvrtok-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trenčín',
		'Slovensko',
		48.894166666,
		18.040555555,
		'Coat%20of%20Arms%20of%20Tren%C4%8D%C3%ADn.svg',
		'Trencin-trencin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/trencin.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hruboňovo',
		'Slovensko',
		48.44722222,
		18.025,
		'',
		'Hrubonovo-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrubonovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Smolník',
		'Slovensko',
		48.730277777,
		20.74,
		'',
		'Smolnik-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/smolnik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľovský Chlmec',
		'Slovensko',
		48.423333333,
		21.979722222,
		'Kr%C3%A1%C4%BEovsk%C3%BD%20Chlmec%20-%20erb.jpg',
		'Kralovsky%20chlmec-trebisov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/kralovsky-chlmec.svg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Banská Bystrica',
		'Slovensko',
		48.735277777,
		19.145277777,
		'Coat%20of%20Arms%20of%20Bansk%C3%A1%20Bystrica.svg',
		'Banska%20bystrica-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/banska-bystrica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dubník',
		'Slovensko',
		47.958056,
		18.411667,
		'',
		'Dubnik-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubnik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bukovec',
		'Slovensko',
		48.70944444,
		21.15083333,
		'',
		'Bukovec-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bukovec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Ľubovňa',
		'Slovensko',
		49.27111111,
		20.68138889,
		'',
		'Nova%20lubovna-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-lubovna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Tatranská Javorina',
		'Slovensko',
		49.268055555,
		20.141388888,
		'',
		'Tatranska%20javorina-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tatranska-javorina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Brezová pod Bradlom',
		'Slovensko',
		48.665277777,
		17.537222222,
		'Coat%20of%20Arms%20of%20Brezov%C3%A1%20pod%20Bradlom.svg',
		'Brezova%20pod%20bradlom-myjava-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/brezova-pod-bradlom.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zborov nad Bystricou',
		'Slovensko',
		49.38277778,
		18.88194444,
		'ZborovCA.jpg',
		'Zborov%20nad%20bystricou-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zborov-nad-bystricou.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šuňava',
		'Slovensko',
		49.03,
		20.088055555,
		'',
		'Sunava-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sunava.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Srnie',
		'Slovensko',
		48.99166667,
		18.10138889,
		'',
		'Horne%20srnie-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-srnie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplínska Teplica',
		'Slovensko',
		48.64527778,
		21.5725,
		'',
		'Zemplinska%20teplica-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemplinska-teplica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lula',
		'Slovensko',
		48.183333333,
		18.366666666,
		'',
		'Lula-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lula.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Domaniža',
		'Slovensko',
		49.04444444,
		18.55277778,
		'',
		'Domaniza-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Červenica',
		'Slovensko',
		48.887,
		21.4506,
		'',
		'Cervenica-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cervenica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rakúsy',
		'Slovensko',
		49.18916667,
		20.38583333,
		'',
		'Rakusy-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rakusy.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hanigovce',
		'Slovensko',
		49.173333,
		21.016667,
		'',
		'Hanigovce-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Spišské Hanušovce',
		'Slovensko',
		49.33472222,
		20.34444444,
		'',
		'Spisske%20hanusovce-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spisske-hanusovce.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Mičiná',
		'Slovensko',
		48.68333333,
		19.23333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Mladonice',
		'Slovensko',
		48.338055555,
		19.127777777,
		'',
		'Dolne%20mladonice-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-mladonice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čebovce',
		'Slovensko',
		48.18027778,
		19.22805556,
		'Coat%20of%20arms%20of%20%C4%8Cebovce.png',
		'Cebovce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cebovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Brekov',
		'Slovensko',
		48.90555556,
		21.83611111,
		'',
		'Brekov-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brekov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čierne Kľačany',
		'Slovensko',
		48.35,
		18.41666667,
		'',
		'Cierne%20klacany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierne-klacany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Forbasy',
		'Slovensko',
		49.297222,
		20.613889,
		'',
		'Forbasy-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/forbasy.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čierny Balog',
		'Slovensko',
		48.747222222,
		19.656111111,
		'Coat%20of%20Arms%20of%20%C4%8Cierny%20Balog.svg',
		'Cierny%20balog-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierny-balog.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Červeník',
		'Slovensko',
		48.47666667,
		17.77861111,
		'',
		'Cervenik-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chrastince',
		'Slovensko',
		48.090833,
		19.25,
		'',
		'Chrastince-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chrastince.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čataj',
		'Slovensko',
		48.27083333,
		17.47638889,
		'',
		'Cataj-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cataj.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Abrahámovce',
		'Slovensko',
		49.044166666,
		20.438888888,
		'',
		'Abrahamovce-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/abrahamovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čadca',
		'Slovensko',
		49.438611111,
		18.788333333,
		'Coat%20of%20Arms%20of%20%C4%8Cadca.svg',
		'Cadca-cadca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/cadca.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Mútne',
		'Slovensko',
		49.463333333,
		19.315833333,
		'Coat%20of%20Arms%20of%20M%C3%BAtne.svg',
		'Mutne-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mutne.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Čierna Voda',
		'Slovensko',
		48.12777778,
		17.65277778,
		'',
		'Cierna%20voda-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierna-voda.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľova Lehota',
		'Slovensko',
		49.02222222,
		19.79361111,
		'',
		'Kralova%20lehota-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kralova-lehota.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lesné',
		'Slovensko',
		48.8,
		21.816667,
		'',
		'Lesne-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lesne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Trnovec',
		'Slovensko',
		48.7989,
		17.1904,
		'Erb%20trnovec.jpg',
		'Trnovec-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trnovec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rimavská Seč',
		'Slovensko',
		48.3045,
		20.2353,
		'Coa%20Slovakia%20Town%20Rimasz%C3%A9cs.svg',
		'Rimavska%20sec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rimavska-sec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kobylnice',
		'Slovensko',
		49.091666666,
		21.542222222,
		'Kobylnice%20erb.jpg',
		'Kobylnice-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kobylnice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kolbovce',
		'Slovensko',
		49.163611111,
		21.726388888,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kolbovce.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Slavnica',
		'Slovensko',
		48.999,
		18.1791,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kežmarok',
		'Slovensko',
		49.138333333,
		20.429166666,
		'Coat%20of%20Arms%20of%20Ke%C5%BEmarok.svg',
		'Kezmarok-kezmarok-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/kezmarok.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Abramová',
		'Slovensko',
		48.936388888,
		18.796388888,
		'',
		'Abramova-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vlková',
		'Slovensko',
		49.05833333,
		20.43055556,
		'',
		'Vlkova-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vlkova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubochňa',
		'Slovensko',
		49.119688888,
		19.166822222,
		'Coat%20of%20Arms%20of%20%C4%BDuboch%C5%88a.svg',
		'Lubochna-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lubochna.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Číž',
		'Slovensko',
		48.313055555,
		20.279444444,
		'Coat%20of%20arms%20of%20%C4%8C%C3%AD%C5%BE.svg',
		'Ciz-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ciz.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Trnávka',
		'Slovensko',
		48.705556,
		21.616667,
		'',
		'Trnavka-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trnavka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pravenec',
		'Slovensko',
		48.85527778,
		18.64944444,
		'',
		'Pravenec-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pravenec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Čaňa',
		'Slovensko',
		48.6125,
		21.324444444,
		'Coat%20of%20arms%20of%20%C4%8Ca%C5%88a.png',
		'Cana-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cana.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Haláčovce',
		'Slovensko',
		48.702778,
		18.195,
		'Coat%20of%20Arms%20of%20Hal%C3%A1%C4%8Dovce.svg',
		'Halacovce-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/halacovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Čabradský Vrbovok',
		'Slovensko',
		48.25694444,
		19.07722222,
		'%C4%8Cabradsk%C3%BD%20Vrbovok.jpg',
		'Cabradsky%20vrbovok-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cabradsky-vrbovok.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Terňa',
		'Slovensko',
		49.111111111,
		21.2375,
		'',
		'Terna-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Červený Kláštor',
		'Slovensko',
		49.39416667,
		20.41083333,
		'',
		'Cerveny%20klastor-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cerveny-klastor.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sverepec',
		'Slovensko',
		49.079722222,
		18.406944444,
		'',
		'Sverepec-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšné Valice',
		'Slovensko',
		48.458333333,
		20.188333333,
		'',
		'Vysne%20valice-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysne-valice.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Čata',
		'Slovensko',
		47.9512,
		18.6485,
		'',
		'Cata-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cata.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Martinček',
		'Slovensko',
		49.0918,
		19.3362,
		'',
		'Martincek-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/martincek.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Uhorská Ves',
		'Slovensko',
		49.0584,
		19.6832,
		'',
		'Uhorska%20ves-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/uhorska-ves.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Žitná-Radiša',
		'Slovensko',
		48.7669,
		18.3433,
		'',
		'Zitna%20-%20radisa-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zitna-radisa.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Anna',
		'Slovensko',
		49.1468,
		19.4688,
		'',
		'Liptovska%20anna-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ivanka pri Dunaji',
		'Slovensko',
		48.183333333,
		17.266666666,
		'Coat%20of%20Arms%20of%20Ivanka%20pri%20Dunaji.svg',
		'Ivanka%20pri%20dunaji-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ivanka-pri-dunaji.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hontianske Moravce',
		'Slovensko',
		48.18361111,
		18.85222222,
		'',
		'Hontianske%20moravce-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hontianske-moravce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Úhorná',
		'Slovensko',
		48.705894444,
		20.676933333,
		'',
		'Uhorna-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/uhorna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Trenčianske Stankovce',
		'Slovensko',
		48.8398,
		17.985,
		'',
		'Trencianske%20stankovce-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trencianske-stankovce.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Orešany',
		'Slovensko',
		48.511111,
		17.9,
		'',
		'Oresany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Halič',
		'Slovensko',
		48.35,
		19.58333333,
		'',
		'Halic-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/halic.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Považská Bystrica',
		'Slovensko',
		49.116666666,
		18.45,
		'Coat%20of%20Arms%20of%20Pova%C5%BEsk%C3%A1%20Bystrica.svg',
		'Povazska%20bystrica-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/povazska-bystrica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hlboké',
		'Slovensko',
		48.658333333,
		17.406944444,
		'',
		'Hlboke-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lubina',
		'Slovensko',
		48.783888888,
		17.735833333,
		'',
		'Lubina-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Žbince',
		'Slovensko',
		48.666667,
		21.879167,
		'Coat%20of%20arms%20%C5%BDbince.jpg',
		'Zbince-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zbince.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Miloslavov',
		'Slovensko',
		48.1,
		17.3,
		'',
		'Miloslavov-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/miloslavov.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Čremošné',
		'Slovensko',
		48.847777777,
		18.903333333,
		'',
		'Cremosne-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cremosne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Červený Kameň',
		'Slovensko',
		49.08611111,
		18.18583333,
		'Coat%20of%20Arms%20of%20%C4%8Cerven%C3%BD%20Kame%C5%88.svg',
		'Cerveny%20kamen-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cerveny-kamen.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Turčiansky Peter',
		'Slovensko',
		49.030555555,
		18.889444444,
		'',
		'Turciansky%20peter-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turciansky-peter.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Štiavnik',
		'Slovensko',
		49.243055555,
		18.466388888,
		'Coat%20of%20Arms%20of%20%C5%A0tiavnik.svg',
		'Stiavnik-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stiavnik.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Košarovce',
		'Slovensko',
		49.041667,
		21.783333,
		'Erb%20kosarovce.jpg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosarovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kapišová',
		'Slovensko',
		49.345,
		21.595,
		'Kapisova%20erb.jpg',
		'Kapisova-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kapisova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čakajovce',
		'Slovensko',
		48.366666666,
		18.033333333,
		'Erb2.gif',
		'Cakajovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cakajovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Sitnica',
		'Slovensko',
		49.066,
		21.7934,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-sitnica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bádice',
		'Slovensko',
		48.4,
		18.133333333,
		'',
		'Badice-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kapušianske Kľačany',
		'Slovensko',
		48.529722222,
		22.108333333,
		'',
		'Kapusianske%20klacany-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kapusianske-klacany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovský Hrádok',
		'Slovensko',
		49.039444444,
		19.724444444,
		'Coat%20of%20Arms%20of%20Liptovsk%C3%BD%20Hr%C3%A1dok.svg',
		'Liptovsky%20hradok-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/liptovsky-hradok.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Turová',
		'Slovensko',
		48.5986,
		19.0531,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čabalovce',
		'Slovensko',
		49.22833333,
		21.96388889,
		'Coat%20of%20arms%20of%20%C4%8Cabalovce.png',
		'Cabalovce-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cabalovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubica',
		'Slovensko',
		49.120555555,
		20.448333333,
		'',
		'Lubica-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lukovištia',
		'Slovensko',
		48.4926,
		20.0244,
		'',
		'Lukovistia-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lukovistia.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ľutina',
		'Slovensko',
		49.16666667,
		21.05,
		'',
		'Lutina-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lutina.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Fulianka',
		'Slovensko',
		49.065,
		21.329722,
		'',
		'Fulianka-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čierne nad Topľou',
		'Slovensko',
		48.99527778,
		21.56777778,
		'Coat%20of%20arms%20of%20%C4%8Cierne%20nad%20Top%C4%BEou.png',
		'Cierne%20nad%20toplou-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierne-nad-toplou.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubiša',
		'Slovensko',
		49.00333333,
		21.94555556,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Mača',
		'Slovensko',
		48.243972222,
		17.692722222,
		'',
		'Velka%20maca-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubotice',
		'Slovensko',
		49.011666666,
		21.273888888,
		'',
		'Lubotice-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čakany',
		'Slovensko',
		48.116666666,
		17.361111111,
		'',
		'Cakany-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Číčov',
		'Slovensko',
		47.766666666,
		17.766666666,
		'',
		'Cicov-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cicov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čachtice',
		'Slovensko',
		48.712222222,
		17.787222222,
		'Cachtice%20erb.jpg',
		'Cachtice-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cachtice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Častá',
		'Slovensko',
		48.39888889,
		17.35916667,
		'',
		'Casta-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/casta.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nevidzany',
		'Slovensko',
		48.2875,
		18.37777778,
		'',
		'Nevidzany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nevidzany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Patince',
		'Slovensko',
		47.7375,
		18.29444444,
		'',
		'Patince-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/patince.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Sudince',
		'Slovensko',
		48.213889,
		18.875,
		'',
		'Sudince-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Skrabské',
		'Slovensko',
		49.00722222,
		21.57777778,
		'',
		'Skrabske-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/skrabske.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hybe',
		'Slovensko',
		49.0445,
		19.829,
		'',
		'Hybe-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hybe.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Jablonka',
		'Slovensko',
		49.12805556,
		22.085,
		'Coat%20of%20arms%20of%20Ni%C5%BEn%C3%A1%20Jablonka.png',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-jablonka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čaklov',
		'Slovensko',
		48.909166666,
		21.626666666,
		'',
		'Caklov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/caklov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Borčice',
		'Slovensko',
		48.979166666,
		18.138055555,
		'',
		'Borcice-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/borcice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čierne',
		'Slovensko',
		49.492222222,
		18.8225,
		'',
		'Cierne-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Moravské Lieskové',
		'Slovensko',
		48.81944444,
		17.79583333,
		'',
		'Moravske%20lieskove-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/moravske-lieskove.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Krížová Ves',
		'Slovensko',
		49.18888889,
		20.4875,
		'',
		'Krizova%20ves-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krizova-ves.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čičmany',
		'Slovensko',
		48.955902777,
		18.516727777,
		'SVK%20%C4%8Ci%C4%8Dmany%20COA.gif',
		'Cicmany-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cicmany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čečejovce',
		'Slovensko',
		48.59722222,
		21.06527778,
		'',
		'Cecejovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cecejovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Piešťany',
		'Slovensko',
		48.583333333,
		17.833333333,
		'Coat%20of%20Arms%20of%20Pie%C5%A1%C5%A5any.svg',
		'Piestany-piestany-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/piestany.svg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ondrašová',
		'Slovensko',
		48.941666666,
		18.808333333,
		'',
		'Ondrasova-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ondrasova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šúrovce',
		'Slovensko',
		48.33277778,
		17.7175,
		'',
		'Surovce-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/surovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Žehra',
		'Slovensko',
		48.97944444,
		20.7925,
		'',
		'Zehra-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ploské',
		'Slovensko',
		48.815,
		21.325,
		'',
		'Ploske-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ploske.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vislanka',
		'Slovensko',
		49.234444444,
		20.861388888,
		'',
		'Vislanka-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vislanka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bohunice',
		'Slovensko',
		49.02,
		18.19555556,
		'Coat%20of%20arms%20of%20Bohunice%20%28Okres%20Ilava%29.png',
		'Bohunice-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Štós',
		'Slovensko',
		48.71111111,
		20.78611111,
		'',
		'Stos-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stos.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Špačince',
		'Slovensko',
		48.440555555,
		17.610833333,
		'',
		'Spacince-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čavoj',
		'Slovensko',
		48.883333,
		18.483333,
		'',
		'Cavoj-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krivoklát',
		'Slovensko',
		49.044444,
		18.166667,
		'',
		'Krivoklat-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dubnica nad Váhom',
		'Slovensko',
		48.9575,
		18.165833333,
		'Coat%20of%20Arms%20of%20Dubnica%20nad%20V%C3%A1hom.svg',
		'Dubnica%20nad%20vahom-ilava-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/dubnica-nad-vahom.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Omastiná',
		'Slovensko',
		48.7771,
		18.3887,
		'',
		'Omastina-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/omastina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ladce',
		'Slovensko',
		49.0379,
		18.287,
		'',
		'Ladce-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Obručné',
		'Slovensko',
		49.3068,
		20.9831,
		'',
		'Obrucne-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Uhorské',
		'Slovensko',
		48.471111,
		19.75,
		'',
		'Uhorske-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/uhorske.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Spišská Nová Ves',
		'Slovensko',
		48.95,
		20.566666666,
		'Coa%20Slovakia%20Town%20Igl%C3%B3.svg',
		'Spisska%20nova%20ves-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/spisska-nova-ves.svg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ždiar',
		'Slovensko',
		49.27083333,
		20.26527778,
		'',
		'Zdiar-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zdiar.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Matúškovo',
		'Slovensko',
		48.16777778,
		17.73277778,
		'',
		'Matuskovo-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/matuskovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sokoľany',
		'Slovensko',
		48.609667,
		21.230333,
		'',
		'Sokolany-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sokolany.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Štefanová',
		'Slovensko',
		48.38472222,
		17.39583333,
		'',
		'Stefanova-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Breza',
		'Slovensko',
		49.3875,
		19.385,
		'',
		'Breza-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/breza.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Trstené pri Hornáde',
		'Slovensko',
		48.5725,
		21.336944444,
		'',
		'Trstene%20pri%20hornade-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trstene-pri-hornade.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vojka nad Dunajom',
		'Slovensko',
		47.976388888,
		17.380555555,
		'Coa%20of%20Vajka.PNG',
		'Vojka%20nad%20dunajom-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vojka-nad-dunajom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Hričov',
		'Slovensko',
		49.23138889,
		18.63388889,
		'',
		'Dolny%20hricov-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-hricov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Brezno',
		'Slovensko',
		48.803611111,
		19.638055555,
		'Coat%20of%20Arms%20of%20Brezno.svg',
		'Brezno-brezno-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/brezno.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nový Život',
		'Slovensko',
		48.122777777,
		17.466666666,
		'',
		'Novy%20zivot-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/novy-zivot.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Šurice',
		'Slovensko',
		48.230277777,
		19.915277777,
		'',
		'Surice-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/surice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kučín',
		'Slovensko',
		49.20888889,
		21.45527778,
		'',
		'Kucin-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kucin.gif'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bolešov',
		'Slovensko',
		48.985555555,
		18.156388888,
		'',
		'Bolesov-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Kostoľany',
		'Slovensko',
		48.510555555,
		17.722777777,
		'',
		'Velke%20kostolany-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-kostolany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Galanta',
		'Slovensko',
		48.191388888,
		17.730833333,
		'Coat%20of%20arms%20of%20Galanta.png',
		'Galanta-galanta-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/galanta.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Želiezovce',
		'Slovensko',
		48.048611111,
		18.660277777,
		'Coat%20of%20Arms%20of%20%C5%BDeliezovce.svg',
		'Zeliezovce-levice-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/zeliezovce.svg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Ludrová',
		'Slovensko',
		49.0472,
		19.3326,
		'',
		'Ludrova-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ludrova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Drienov',
		'Slovensko',
		48.873333333,
		21.270555555,
		'SVK%20Obec%20Drienov%20COA.png',
		'Drienov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drienov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Žakarovce',
		'Slovensko',
		48.877777777,
		20.925,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zakarovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ždaňa',
		'Slovensko',
		48.60472222,
		21.35,
		'Coat%20of%20arms%20of%20%C5%BDda%C5%88a.svg',
		'Zdana-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zdana.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hrušovo',
		'Slovensko',
		48.5127,
		20.0497,
		'',
		'Hrusovo-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krušinec',
		'Slovensko',
		49.231666666,
		21.662222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nemešany',
		'Slovensko',
		49.0037,
		20.6839,
		'',
		'Nemesany-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nemesany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krajné',
		'Slovensko',
		48.700555555,
		17.686111111,
		'Krajn%C3%A9%20erb.jpg',
		'Krajne-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krajne.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Blh',
		'Slovensko',
		48.445,
		20.11722222,
		'',
		'Velky%20blh-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chrastné',
		'Slovensko',
		48.8,
		21.35,
		'',
		'Chrastne-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chrastne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sereď',
		'Slovensko',
		48.283333333,
		17.733333333,
		'Coat%20of%20arms%20of%20Sere%C4%8F.png',
		'Sered-galanta-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Haniska',
		'Slovensko',
		48.61916667,
		21.25138889,
		'',
		'Haniska-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Štôla',
		'Slovensko',
		49.0939375,
		20.139249722,
		'SVK%20%C5%A0t%C3%B4la%20COA.png',
		'Stola-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stola.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Košecké Podhradie',
		'Slovensko',
		48.97333333,
		18.30694444,
		'',
		'Kosecke%20podhradie-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosecke-podhradie.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Žabokreky nad Nitrou',
		'Slovensko',
		48.62638889,
		18.30277778,
		'',
		'Zabokreky%20nad%20nitrou-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šútovo',
		'Slovensko',
		49.151005555,
		19.08265,
		'SutovoErb.gif',
		'Sutovo-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sutovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sedmerovec',
		'Slovensko',
		49.0132,
		18.1745,
		'',
		'Sedmerovec-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ilava',
		'Slovensko',
		48.999444444,
		18.236111111,
		'Coat%20of%20Arms%20of%20Ilava.svg',
		'Ilava-ilava-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/ilava.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hervartov',
		'Slovensko',
		49.246702777,
		21.203966666,
		'',
		'Hervartov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Cetín',
		'Slovensko',
		48.22138889,
		18.19555556,
		'',
		'Velky%20cetin-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-cetin.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Klubina',
		'Slovensko',
		49.3575,
		18.892777777,
		'',
		'Klubina-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podkriváň',
		'Slovensko',
		48.513889,
		19.458056,
		'',
		'Podkrivan-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podkrivan.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lehota',
		'Slovensko',
		48.31361111,
		17.97416667,
		'',
		'Lehota-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lehota.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kravany',
		'Slovensko',
		48.99833333,
		20.20277778,
		'',
		'Kravany-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kravany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Pruské',
		'Slovensko',
		49.0265,
		18.2108,
		'Coat%20of%20Arms%20of%20Prusk%C3%A9.svg',
		'Pruske-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pruske.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Tuchyňa',
		'Slovensko',
		49.041667,
		18.216667,
		'',
		'Tuchyna-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tuchyna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Štítnik',
		'Slovensko',
		48.657777777,
		20.365,
		'',
		'Stitnik-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stitnik.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Šariš',
		'Slovensko',
		49.00833333,
		21.18333333,
		'',
		'Maly%20saris-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/maly-saris.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Švábovce',
		'Slovensko',
		49.02638889,
		20.35833333,
		'',
		'Svabovce-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svabovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Žitavany',
		'Slovensko',
		48.39861111,
		18.42055556,
		'',
		'Zitavany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zitavany.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Obišovce',
		'Slovensko',
		48.861944444,
		21.238333333,
		'',
		'Obisovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/obisovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Žarnovica',
		'Slovensko',
		48.483333333,
		18.716666666,
		'Coat%20of%20Arms%20of%20%C5%BDarnovica.svg',
		'Zarnovica-zarnovica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/zarnovica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rákoš',
		'Slovensko',
		48.64583333,
		21.42444444,
		'',
		'Rakos-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rakos.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Štvrtok',
		'Slovensko',
		48.82027778,
		17.88194444,
		'',
		'Stvrtok-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stvrtok.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Michalovce',
		'Slovensko',
		48.7575,
		21.918333333,
		'Coat%20of%20Arms%20of%20Michalovce.svg',
		'Michalovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/michalovce.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kameničany',
		'Slovensko',
		48.9913103,
		18.1704861,
		'',
		'Kamenicany-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podhorie',
		'Slovensko',
		49.17222222,
		18.64166667,
		'',
		'Podhorie-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bojná',
		'Slovensko',
		48.57611111,
		18.05666667,
		'',
		'Bojna-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vršatské Podhradie',
		'Slovensko',
		49.0644,
		18.1532,
		'Coat%20of%20Arms%20of%20Vr%C5%A1atsk%C3%A9%20Podhradie.svg',
		'Vrsatske%20podhradie-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vrsatske-podhradie.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Oborín',
		'Slovensko',
		48.54333333,
		21.88388889,
		'',
		'Oborin-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oborin.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Klieština',
		'Slovensko',
		49.183333,
		18.354167,
		'',
		'Kliestina-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kliestina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Mikušovce',
		'Slovensko',
		49.0632036,
		18.2073986,
		'',
		'Mikusovce-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mikusovce.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Stretavka',
		'Slovensko',
		48.621111,
		21.988889,
		'',
		'Stretavka-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Špania Dolina',
		'Slovensko',
		48.80805556,
		19.13305556,
		'%C5%A0pania%20Dolina%20CoA.svg',
		'Spania%20dolina-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spania-dolina.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Štiavnické Bane',
		'Slovensko',
		48.43916667,
		18.87,
		'',
		'Stiavnicke%20bane-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stiavnicke-bane.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Seňa',
		'Slovensko',
		48.55833333,
		21.25277778,
		'',
		'Sena-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sena.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Boleráz',
		'Slovensko',
		48.465833333,
		17.493055555,
		'',
		'Boleraz-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/boleraz.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Divina',
		'Slovensko',
		49.27222222,
		18.69444444,
		'SVK%20Divina%20COA.jpg',
		'Divina-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/divina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubovec',
		'Slovensko',
		48.913889,
		21.175,
		'',
		'Lubovec-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lubovec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Štefanov',
		'Slovensko',
		48.678333333,
		17.200277777,
		'',
		'Stefanov-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stefanov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Poruba',
		'Slovensko',
		48.941111111,
		18.305,
		'',
		'Horna%20poruba-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Abovce',
		'Slovensko',
		48.319166666,
		20.338611111,
		'',
		'Abovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/abovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Žalobín',
		'Slovensko',
		48.96861111,
		21.72805556,
		'Coat%20of%20arms%20of%20%C5%BDalob%C3%ADn.png',
		'Zalobin-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zalobin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Štvrtok na Ostrove',
		'Slovensko',
		48.09995,
		17.35257,
		'',
		'Stvrtok%20na%20ostrove-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šurany',
		'Slovensko',
		48.087222222,
		18.186111111,
		'Coa%20Slovakia%20Town%20%C5%A0urany.svg',
		'Surany-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/surany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Žiar nad Hronom',
		'Slovensko',
		48.591944444,
		18.853333333,
		'Coa%20Slovakia%20Town%20Garamszentkereszt.svg',
		'Ziar%20nad%20hronom-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/ziar-nad-hronom.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Orešany',
		'Slovensko',
		48.466111111,
		17.439444444,
		'Horn%C3%A9%20Ore%C5%A1any%20-%20erb.jpg',
		'Horne%20oresany-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-oresany.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Žihárec',
		'Slovensko',
		48.07333333,
		17.88111111,
		'',
		'Ziharec-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lovinobaňa',
		'Slovensko',
		48.4375,
		19.589444444,
		'',
		'Lovinobana-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lovinobana.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Licince',
		'Slovensko',
		48.5375,
		20.297222,
		'',
		'Licince-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/licince.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Priepasné',
		'Slovensko',
		48.69166667,
		17.59166667,
		'',
		'Priepasne-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/priepasne.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Svätý Jur',
		'Slovensko',
		48.251944444,
		17.215555555,
		'Coat%20of%20Arms%20of%20Sv%C3%A4t%C3%BD%20Jur.svg',
		'Svaty%20jur-pezinok-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/svaty-jur.svg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Fiľakovo',
		'Slovensko',
		48.271944444,
		19.828611111,
		'Coa%20Slovakia%20Town%20F%C3%BClek.svg',
		'Filakovo-lucenec-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/filakovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Palárikovo',
		'Slovensko',
		48.043333333,
		18.073333333,
		'',
		'Palarikovo-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/palarikovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Závada',
		'Slovensko',
		49.17277778,
		21.78527778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Závadka',
		'Slovensko',
		48.92722222,
		21.84,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zavadka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Púchov',
		'Slovensko',
		49.12,
		18.330555555,
		'Coat%20of%20Arms%20of%20P%C3%BAchov.svg',
		'Puchov-puchov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/puchov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bobrov',
		'Slovensko',
		49.428055555,
		19.544166666,
		'',
		'Bobrov-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bobrov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Radvaň nad Dunajom',
		'Slovensko',
		47.74611111,
		18.36638889,
		'',
		'Radvan%20nad%20dunajom-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radvan-nad-dunajom.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Párnica',
		'Slovensko',
		49.1958,
		19.2,
		'',
		'Parnica-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jazernica',
		'Slovensko',
		48.9275,
		18.831388888,
		'',
		'Jazernica-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšné Remety',
		'Slovensko',
		48.826388888,
		22.316666666,
		'',
		'Vysne%20remety-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nemce',
		'Slovensko',
		48.7625,
		19.18527778,
		'',
		'Nemce-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nemce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Turnianska Nová Ves',
		'Slovensko',
		48.5778,
		20.8875,
		'',
		'Turnianska%20nova%20ves-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turnianska-nova-ves.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zálesie',
		'Slovensko',
		48.165,
		17.275,
		'',
		'Zalesie-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zalesie.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Benkovce',
		'Slovensko',
		48.949166666,
		21.710277777,
		'',
		'Benkovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/benkovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Rovné',
		'Slovensko',
		49.281944444,
		21.518333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rovne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Otrhánky',
		'Slovensko',
		48.691944,
		18.207222,
		'Coat%20of%20Arms%20of%20Otrh%C3%A1nky.svg',
		'Otrhanky-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/otrhanky.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Visolaje',
		'Slovensko',
		49.06833333,
		18.36305556,
		'Erb%20visolaje.gif',
		'Visolaje-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kuraľany',
		'Slovensko',
		47.983333333,
		18.55,
		'',
		'Kuralany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kuralany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Karlová',
		'Slovensko',
		48.960555555,
		18.901111111,
		'',
		'Karlova-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zámutov',
		'Slovensko',
		48.90277778,
		21.56111111,
		'',
		'Zamutov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zamutov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Záhorie',
		'Slovensko',
		48.48333333,
		17.11666667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sliač',
		'Slovensko',
		48.625555555,
		19.151944444,
		'Coat%20of%20Arms%20of%20Slia%C4%8D.svg',
		'Sliac-zvolen-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/sliac.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Beša',
		'Slovensko',
		48.534166666,
		21.9525,
		'',
		'Besa-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/besa.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kováčová',
		'Slovensko',
		48.601388888,
		19.104166666,
		'Coat%20of%20Arms%20of%20Kov%C3%A1%C4%8Dov%C3%A1.svg',
		'Kovacova-zvolen-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kovacova.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ďurčiná',
		'Slovensko',
		49.062222,
		18.654167,
		'',
		'Durcina-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Myšľa',
		'Slovensko',
		48.62361111,
		21.36527778,
		'',
		'Nizna%20mysla-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-mysla.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bánovce nad Ondavou',
		'Slovensko',
		48.68333333,
		21.81666667,
		'Coat%20of%20arms%20of%20Banovce%20nad%20Ondavou.png',
		'Banovce%20nad%20ondavou-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/banovce-nad-ondavou.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Badín',
		'Slovensko',
		48.26666667,
		19.06666667,
		'',
		'Dolny%20badin-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Raslavice',
		'Slovensko',
		49.15,
		21.31666667,
		'',
		'Raslavice-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Janov',
		'Slovensko',
		48.938611111,
		21.178333333,
		'',
		'Janov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Poruba pod Vihorlatom',
		'Slovensko',
		48.825,
		22.13722222,
		'',
		'Poruba%20pod%20vihorlatom-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/poruba-pod-vihorlatom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Šoltýska',
		'Slovensko',
		48.580277777,
		19.744444444,
		'',
		'Soltyska-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/soltyska.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Mýtna',
		'Slovensko',
		48.46666667,
		19.55,
		'',
		'Mytna-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sady nad Torysou',
		'Slovensko',
		48.7075,
		21.3475,
		'',
		'Sady%20nad%20torysou-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sady-nad-torysou.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Gočovo',
		'Slovensko',
		48.758333,
		20.417778,
		'',
		'Gocovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gocovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľ',
		'Slovensko',
		48.32833333,
		20.34166667,
		'',
		'Kral-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kral.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Závadka nad Hronom',
		'Slovensko',
		48.85,
		19.916666666,
		'',
		'Zavadka%20nad%20hronom-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zavadka-nad-hronom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Koniarovce',
		'Slovensko',
		48.430556,
		18.091667,
		'',
		'Koniarovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zádor',
		'Slovensko',
		48.32138889,
		20.24138889,
		'',
		'Zador-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chorvátsky Grob',
		'Slovensko',
		48.2275,
		17.29083333,
		'ChorvatskyGrob.jpg',
		'Chorvatsky%20grob-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chorvatsky-grob.jpg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Miklušovce',
		'Slovensko',
		48.916667,
		21.080556,
		'',
		'Miklusovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/miklusovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ábelová',
		'Slovensko',
		48.410833333,
		19.432222222,
		'',
		'Abelova-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/abelova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kaloša',
		'Slovensko',
		48.422222,
		20.224167,
		'',
		'Kalosa-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalosa.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zázrivá',
		'Slovensko',
		49.279166666,
		19.158333333,
		'Coat%20of%20Arms%20of%20Z%C3%A1zriv%C3%A1.svg',
		'Zazriva-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zazriva.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lednické Rovne',
		'Slovensko',
		49.068888888,
		18.287777777,
		'',
		'Lednicke%20rovne-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lednicke-rovne.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Zádiel',
		'Slovensko',
		48.61388889,
		20.83277778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zadiel.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Polina',
		'Slovensko',
		48.493611111,
		20.212222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/polina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Pisaná',
		'Slovensko',
		49.401944444,
		21.613611111,
		'',
		'Vysna%20pisana-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-pisana.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Poltár',
		'Slovensko',
		48.430555555,
		19.7975,
		'Coat%20of%20Arms%20of%20Polt%C3%A1r.svg',
		'Poltar-poltar-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/poltar.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dúbrava',
		'Slovensko',
		48.98333333,
		20.85,
		'',
		'Dubrava-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubrava.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tekovské Lužany',
		'Slovensko',
		48.098611111,
		18.540277777,
		'',
		'Tekovske%20luzany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tekovske-luzany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Radošina',
		'Slovensko',
		48.54555556,
		17.93805556,
		'',
		'Radosina-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sobrance',
		'Slovensko',
		48.746,
		22.179,
		'Coat%20of%20Arms%20of%20Sobrance.svg',
		'Sobrance-sobrance-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/sobrance.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Borský Mikuláš',
		'Slovensko',
		48.627777777,
		17.212777777,
		'',
		'Borsky%20mikulas-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/borsky-mikulas.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Dubnica',
		'Slovensko',
		48.933333333,
		18.15,
		'Coat%20of%20Arms%20of%20Nov%C3%A1%20Dubnica.svg',
		'Nova%20dubnica-ilava-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/nova-dubnica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lieskovec',
		'Slovensko',
		48.95,
		21.81666667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lieskovec.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Trebišov',
		'Slovensko',
		48.633333333,
		21.716666666,
		'Coat%20of%20arms%20of%20Trebi%C5%A1ov.png',
		'Trebisov-trebisov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/trebisov.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bučany',
		'Slovensko',
		48.41861111,
		17.69722222,
		'',
		'Bucany-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bucany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Štitáre',
		'Slovensko',
		48.35,
		18.158333333,
		'',
		'Stitare-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stitare.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Tlmače',
		'Slovensko',
		48.283333333,
		18.533333333,
		'Coat%20of%20arms%20of%20Tlma%C4%8De.png',
		'Tlmace-levice-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/tlmace.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bátovce',
		'Slovensko',
		48.291111111,
		18.745,
		'',
		'Batovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/batovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Petrovany',
		'Slovensko',
		48.91944444,
		21.26944444,
		'',
		'Petrovany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/petrovany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Zvolenská Slatina',
		'Slovensko',
		48.561388888,
		19.26,
		'Zvolensk%C3%A1%20Slatina%20-%20erb%20obce.jpg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zvolenska-slatina.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Zákamenné',
		'Slovensko',
		49.389722222,
		19.3025,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zakamenne.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Záhorská Ves',
		'Slovensko',
		48.38,
		16.8444,
		'',
		'Zahorska%20ves-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vlachy',
		'Slovensko',
		49.091667,
		19.475,
		'',
		'Vlachy-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hodejovec',
		'Slovensko',
		48.2824,
		20.0158,
		'',
		'Hodejovec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Levoča',
		'Slovensko',
		49.022777777,
		20.590555555,
		'Coat%20of%20Arms%20of%20Levo%C4%8Da.svg',
		'Levoca-levoca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/levoca.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hutka',
		'Slovensko',
		49.397222,
		21.430556,
		'',
		'Hutka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Svätý Anton',
		'Slovensko',
		48.422,
		18.941,
		'',
		'Svaty%20anton-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Oľšov',
		'Slovensko',
		49.180556,
		20.879167,
		'',
		'Olsov-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/olsov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Komjatice',
		'Slovensko',
		48.15833333,
		18.16666667,
		'',
		'Komjatice-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Korunková',
		'Slovensko',
		49.2,
		21.745833333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Závod',
		'Slovensko',
		48.54722222,
		17.03055556,
		'',
		'Zavod-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zavod.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Prihradzany',
		'Slovensko',
		48.583333,
		20.238889,
		'',
		'Prihradzany-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prihradzany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Klenová',
		'Slovensko',
		48.94111111,
		22.33361111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Otrokovce',
		'Slovensko',
		48.5,
		17.88333333,
		'',
		'Horne%20otrokovce-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dulov',
		'Slovensko',
		49.036111,
		18.248333,
		'Coa%20Slovakia%20Town%20Dulov.svg',
		'Dulov-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dulov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Záskalie',
		'Slovensko',
		49.13583333,
		18.5175,
		'',
		'Zaskalie-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižné Nemecké',
		'Slovensko',
		48.65,
		22.25,
		'',
		'Nizne%20nemecke-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kvačany',
		'Slovensko',
		48.945,
		21.08638889,
		'',
		'Kvacany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šumiac',
		'Slovensko',
		48.84,
		20.129722222,
		'',
		'Sumiac-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sumiac.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Holčíkovce',
		'Slovensko',
		49.016667,
		21.723889,
		'',
		'Holcikovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/holcikovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jakubovany',
		'Slovensko',
		49.10666667,
		21.14166667,
		'',
		'Jakubovany-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kojšov',
		'Slovensko',
		48.82222222,
		20.98888889,
		'',
		'Kojsov-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kojsov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ľudovítová',
		'Slovensko',
		48.397222,
		18.077778,
		'',
		'Ludovitova-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Havranec',
		'Slovensko',
		49.411111,
		21.555556,
		'Havranec%20erb.jpg',
		'Havranec-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/havranec.jpg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Poruba',
		'Slovensko',
		48.8325089,
		18.5903961,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/poruba.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dubovce',
		'Slovensko',
		48.7725,
		17.248611,
		'',
		'Dubovce-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lopúchov',
		'Slovensko',
		49.138889,
		21.370833,
		'',
		'Lopuchov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šiatorská Bukovinka',
		'Slovensko',
		48.183888888,
		19.829166666,
		'',
		'Siatorska%20bukovinka-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/siatorska-bukovinka.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Chrenovec-Brusno',
		'Slovensko',
		48.77611111,
		18.72333333,
		'',
		'Chrenovec-brusno-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Ves nad Žitavou',
		'Slovensko',
		48.283333333,
		18.333333333,
		'Nova%20ves%20nad%20zitavou.JPG',
		'Nova%20ves%20nad%20zitavou-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-ves-nad-zitavou.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kokšov-Bakša',
		'Slovensko',
		48.647222,
		21.325,
		'',
		'Koksov-baksa-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/koksov-baksa.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Slatina nad Bebravou',
		'Slovensko',
		48.8372,
		18.2644,
		'',
		'Slatina%20nad%20bebravou-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Doľany',
		'Slovensko',
		49.01166667,
		20.65305556,
		'',
		'Dolany-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tisovec',
		'Slovensko',
		48.680555555,
		19.945555555,
		'Coat%20of%20arms%20of%20Tisovec.png',
		'Tisovec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/tisovec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Temeš',
		'Slovensko',
		48.868333,
		18.477222,
		'',
		'Temes-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/temes.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Gočaltovo',
		'Slovensko',
		48.638611,
		20.344722,
		'',
		'Gocaltovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gocaltovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sedlice',
		'Slovensko',
		48.919166666,
		21.118611111,
		'Erb%20Sedlice.jpg',
		'Sedlice-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sedlice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Predajná',
		'Slovensko',
		48.81388889,
		19.4625,
		'Predajna.gif',
		'Predajna-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/predajna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Košúty',
		'Slovensko',
		48.17222222,
		17.65555556,
		'Coa%20Slovakia%20Town%20Nemeskos%C3%BAt.svg',
		'Kosuty-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosuty.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rejdová',
		'Slovensko',
		48.790277777,
		20.283611111,
		'',
		'Rejdova-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rejdova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Baldovce',
		'Slovensko',
		48.991944444,
		20.713611111,
		'',
		'Baldovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Radošovce',
		'Slovensko',
		48.773333333,
		17.276666666,
		'',
		'Radosovce-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radosovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Bierovce',
		'Slovensko',
		48.8525,
		17.9831,
		'',
		'Velke%20bierovce-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Branovo',
		'Slovensko',
		48.023611,
		18.306111,
		'',
		'Branovo-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/branovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kamienka',
		'Slovensko',
		49.33166667,
		20.61527778,
		'',
		'Kamienka-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kamienka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Švedlár',
		'Slovensko',
		48.81388889,
		20.70833333,
		'',
		'Svedlar-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svedlar.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovský Michal',
		'Slovensko',
		49.09611111,
		19.43972222,
		'',
		'Liptovsky%20michal-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ďurkov',
		'Slovensko',
		48.70777778,
		21.44638889,
		'',
		'Durkov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/durkov.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nedašovce',
		'Slovensko',
		48.666667,
		18.3125,
		'',
		'Nedasovce-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gruzovce',
		'Slovensko',
		48.974167,
		21.864167,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Široké',
		'Slovensko',
		48.999166666,
		20.943333333,
		'Erb%20obce%20Siroke.gif',
		'Siroke-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/siroke.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šaľa',
		'Slovensko',
		48.15,
		17.883333333,
		'Coat%20of%20arms%20of%20%C5%A0a%C4%BEa.png',
		'Sala-sala-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/sala.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Lazany',
		'Slovensko',
		48.818888888,
		18.621388888,
		'',
		'Lazany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nitrianske Pravno',
		'Slovensko',
		48.866666666,
		18.633333333,
		'Coat%20of%20Arms%20of%20Nitrianske%20Pravno.svg',
		'Nitrianske%20pravno-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Diviacka Nová Ves',
		'Slovensko',
		48.74805556,
		18.49972222,
		'',
		'Diviacka%20nova%20ves-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Udavské',
		'Slovensko',
		48.973888888,
		21.965555555,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/udavske.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišské Michaľany',
		'Slovensko',
		49.069166666,
		21.137222222,
		'',
		'Sarisske%20michalany-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sarisske-michalany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Andovce',
		'Slovensko',
		47.994444444,
		18.106388888,
		'',
		'Andovce-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/andovce.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Miroľa',
		'Slovensko',
		49.32777778,
		21.73277778,
		'Mirola%20erb11.jpg',
		'Mirola-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šintava',
		'Slovensko',
		48.2828561,
		17.7531743,
		'Coat%20of%20Arms%20of%20%C5%A0intava.svg',
		'Sintava-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sintava.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rudník',
		'Slovensko',
		48.75722222,
		17.64916667,
		'',
		'Rudnik-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rudnik.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rabča',
		'Slovensko',
		49.478888888,
		19.482777777,
		'',
		'Rabca-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rabca.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šalgovce',
		'Slovensko',
		48.525,
		17.897222,
		'',
		'Salgovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vysoká nad Uhom',
		'Slovensko',
		48.6278,
		22.0917,
		'',
		'Vysoka%20nad%20uhom-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysoka-nad-uhom.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Spišský Hrhov',
		'Slovensko',
		49,
		20.64166667,
		'Coat%20of%20Arms%20of%20Spi%C5%A1sk%C3%BD%20Hrhov.png',
		'Spissky%20hrhov-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spissky-hrhov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Námestovo',
		'Slovensko',
		49.41,
		19.48,
		'Coat%20of%20Arms%20of%20N%C3%A1mestovo.svg',
		'Namestovo-namestovo-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/namestovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Šišov',
		'Slovensko',
		48.656047222,
		18.18185,
		'',
		'Sisov-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kraskovo',
		'Slovensko',
		48.5012,
		19.9892,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dobrá Niva',
		'Slovensko',
		48.47138889,
		19.10222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dobra-niva.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kolta',
		'Slovensko',
		48.016667,
		18.416667,
		'',
		'Kolta-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kolta.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Trstice',
		'Slovensko',
		48.014166666,
		17.806111111,
		'',
		'Trstice-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trstice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kolárovo',
		'Slovensko',
		47.915277777,
		17.997222222,
		'Coat%20of%20Arms%20of%20Kol%C3%A1rovo.svg',
		'Kolarovo-komarno-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/kolarovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Smolinské',
		'Slovensko',
		48.675,
		17.129167,
		'SmolinskeErb.jpg',
		'Smolinske-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/smolinske.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Jarabá',
		'Slovensko',
		48.89,
		19.688611111,
		'',
		'Jaraba-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jaraba.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Mičiná',
		'Slovensko',
		48.69722222,
		19.21444444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rišňovce',
		'Slovensko',
		48.36944444,
		17.89444444,
		'',
		'Risnovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplínska Široká',
		'Slovensko',
		48.6928,
		21.9772,
		'',
		'Zemplinska%20siroka-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gabčíkovo',
		'Slovensko',
		47.89211,
		17.57884,
		'Coat%20of%20Arms%20of%20Gab%C4%8D%C3%ADkovo.svg',
		'Gabcikovo-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/gabcikovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Breznička',
		'Slovensko',
		49.22388889,
		21.69972222,
		'',
		'Breznicka-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/breznicka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Voľa',
		'Slovensko',
		48.84444444,
		21.85,
		'Coat%20of%20arms%20of%20Vo%C4%BEa.png',
		'Vola-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vola.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Šahy',
		'Slovensko',
		48.066666666,
		18.966666666,
		'Coat%20of%20Arms%20of%20%C5%A0ahy.svg',
		'Sahy-levice-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/sahy.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ochodnica',
		'Slovensko',
		49.347577777,
		18.795108333,
		'',
		'Ochodnica-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Opoj',
		'Slovensko',
		48.3,
		17.65,
		'',
		'Opoj-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/opoj.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rankovce',
		'Slovensko',
		48.8,
		21.466666666,
		'',
		'Rankovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Koválovec',
		'Slovensko',
		48.783333,
		17.3,
		'',
		'Kovalovec-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Blatná na Ostrove',
		'Slovensko',
		48.005555555,
		17.440555555,
		'',
		'Blatna%20na%20ostrove-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mengusovce',
		'Slovensko',
		49.074444444,
		20.138888888,
		'',
		'Mengusovce-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mengusovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Šoporňa',
		'Slovensko',
		48.25305556,
		17.81444444,
		'',
		'Soporna-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/soporna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Voľa',
		'Slovensko',
		49.249722222,
		21.361666666,
		'',
		'Vysna%20vola-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-vola.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Boheľov',
		'Slovensko',
		47.92,
		17.694444444,
		'',
		'Bohelov-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jasenové',
		'Slovensko',
		49.109444,
		18.64,
		'',
		'Jasenove-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šamorín',
		'Slovensko',
		48.026666666,
		17.311666666,
		'Coat%20of%20Arms%20of%20%C5%A0amor%C3%ADn.svg',
		'Samorin-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pokryváč',
		'Slovensko',
		49.2,
		19.4,
		'',
		'Pokryvac-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pokryvac.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Leštiny',
		'Slovensko',
		49.189108333,
		19.351711111,
		'',
		'Lestiny-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nemšová',
		'Slovensko',
		48.966944444,
		18.116944444,
		'Coat%20of%20arms%20of%20Nem%C5%A1ov%C3%A1.png',
		'Nemsova-trencin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/nemsova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hronovce',
		'Slovensko',
		48.004166666,
		18.655555555,
		'',
		'Hronovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hronovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Melek',
		'Slovensko',
		48.2,
		18.333333333,
		'',
		'Melek-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/melek.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vislava',
		'Slovensko',
		49.278055555,
		21.663055555,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Borová',
		'Slovensko',
		48.388333333,
		17.443055555,
		'',
		'Borova-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Štrba',
		'Slovensko',
		49.054208333,
		20.078527777,
		'ERB%20OBCE%20%C5%A0TRBA.jpg',
		'Strba-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ulič',
		'Slovensko',
		48.96111111,
		22.42416667,
		'Coat%20of%20Arms%20of%20Uli%C4%8D.svg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ulic.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Šenkvice',
		'Slovensko',
		48.30166667,
		17.34555556,
		'',
		'Senkvice-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nové Mesto nad Váhom',
		'Slovensko',
		48.783333333,
		17.833333333,
		'Coat%20of%20arms%20of%20Nov%C3%A9%20Mesto%20nad%20V%C3%A1hom.png',
		'Nove%20mesto%20nad%20vahom-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/nove-mesto-nad-vahom.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Olšava',
		'Slovensko',
		49.158611111,
		21.603888888,
		'ErbVysnaOlsava.png',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-olsava.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rohožník',
		'Slovensko',
		49.11111111,
		21.7625,
		'',
		'Rohoznik-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rohoznik.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ruskovce',
		'Slovensko',
		48.74389,
		18.18889,
		'',
		'Ruskovce-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kotrčiná Lúčka',
		'Slovensko',
		49.25,
		18.83333333,
		'',
		'Kotrcina%20lucka-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šarbov',
		'Slovensko',
		49.42722222,
		21.63027778,
		'',
		'Sarbov-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sarbov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dvorníky-Včeláre',
		'Slovensko',
		48.6,
		20.83888889,
		'',
		'Dvorniky-vcelare-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dvorniky-vcelare.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Danišovce',
		'Slovensko',
		48.95,
		20.62,
		'Danisovce%20erb.jpg',
		'Danisovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/danisovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Klenov',
		'Slovensko',
		48.928611111,
		21.055555555,
		'Coa%20Slovakia%20Town%20Kelemb%C3%A9r.svg',
		'Klenov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klenov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nezbudská Lúčka',
		'Slovensko',
		49.175,
		18.866666666,
		'',
		'Nezbudska%20lucka-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ľutov',
		'Slovensko',
		48.775,
		18.280556,
		'',
		'Lutov-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bory',
		'Slovensko',
		48.183333333,
		18.75,
		'',
		'Bory-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Beniakovce',
		'Slovensko',
		48.769444444,
		21.3175,
		'',
		'Beniakovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bočiar',
		'Slovensko',
		48.59222222,
		21.23555556,
		'',
		'Bociar-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bociar.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bziny',
		'Slovensko',
		49.227222222,
		19.322777777,
		'Coat%20of%20arms%20of%20Bziny.png',
		'Bziny-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bziny.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišské Dravce',
		'Slovensko',
		49.175,
		20.863055555,
		'',
		'Sarisske%20dravce-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sarisske-dravce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Turovce',
		'Slovensko',
		48.098888888,
		18.944166666,
		'',
		'Velke%20turovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brvnište',
		'Slovensko',
		49.214444444,
		18.427222222,
		'',
		'Brvniste-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brvniste.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Brusník',
		'Slovensko',
		48.299167,
		19.401667,
		'',
		'Brusnik-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vieska nad Žitavou',
		'Slovensko',
		48.3168,
		18.3595,
		'',
		'Vieska%20nad%20zitavou-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vieska-nad-zitavou.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Baňa',
		'Slovensko',
		49.216166666,
		21.606138888,
		'',
		'Bana-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bana.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bulhary',
		'Slovensko',
		48.293333333,
		19.848055555,
		'',
		'Bulhary-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bulhary.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Boliarov',
		'Slovensko',
		48.8,
		21.433333,
		'',
		'Boliarov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/boliarov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Babiná',
		'Slovensko',
		48.435277777,
		19.091111111,
		'',
		'Babina-zvolen-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bešeňová',
		'Slovensko',
		49.100277777,
		19.440277777,
		'',
		'Besenova-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/besenova.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bobot',
		'Slovensko',
		48.805555555,
		18.193055555,
		'',
		'Bobot-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bobot.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bernolákovo',
		'Slovensko',
		48.199166666,
		17.300277777,
		'Coat%20of%20Arms%20of%20Bernol%C3%A1kovo.svg',
		'Bernolakovo-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bernolakovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rovensko',
		'Slovensko',
		48.712777777,
		17.376666666,
		'Erb%20Rovensko.jpg',
		'Rovensko-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Olešná',
		'Slovensko',
		49.423516666,
		18.673963888,
		'',
		'Olesna-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/olesna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kopernica',
		'Slovensko',
		48.6857,
		18.8741,
		'Coat%20of%20Arms%20of%20Kopernica.svg',
		'Kopernica-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kopernica.svg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Bertotovce',
		'Slovensko',
		49.02361111,
		21.02194444,
		'',
		'Bertotovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bertotovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bodza',
		'Slovensko',
		47.833889,
		17.829444,
		'',
		'Bodza-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bodza.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Beňuš',
		'Slovensko',
		48.82916667,
		19.76027778,
		'',
		'Benus-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Streda nad Bodrogom',
		'Slovensko',
		48.36666667,
		21.76666667,
		'Bodrogszerdahely%2C%20blazono.svg',
		'Streda%20nad%20bodrogom-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/streda-nad-bodrogom.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ladice',
		'Slovensko',
		48.4,
		18.266667,
		'',
		'Ladice-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Belín',
		'Slovensko',
		48.341666666,
		20.108333333,
		'',
		'Belin-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bílkove Humence',
		'Slovensko',
		48.584166666,
		17.235277777,
		'',
		'Bilkove%20humence-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brieštie',
		'Slovensko',
		48.916666666,
		18.7375,
		'',
		'Briestie-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/briestie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Rimavská Sobota',
		'Slovensko',
		48.381430555,
		20.019963888,
		'Coat%20of%20Arms%20of%20Rimavsk%C3%A1%20Sobota.svg',
		'Flag%20of%20Rimaszombat%20%281941%29.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/rimavska-sobota.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Boťany',
		'Slovensko',
		48.45,
		22.1,
		'Botany%20erb.png',
		'Botany-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/botany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kružná',
		'Slovensko',
		48.633333,
		20.466667,
		'',
		'Kruzna-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kruzna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Beňadovo',
		'Slovensko',
		49.433888888,
		19.3425,
		'2400-benadovo.png',
		'Benadovo-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/benadovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Oravský Biely Potok',
		'Slovensko',
		49.285833333,
		19.552222222,
		'',
		'Oravsky%20biely%20potok-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oravsky-biely-potok.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Magnezitovce',
		'Slovensko',
		48.66805556,
		20.22527778,
		'',
		'Magnezitovce-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/magnezitovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sabinov',
		'Slovensko',
		49.1,
		21.1,
		'Coat%20of%20Arms%20of%20Sabinov.svg',
		'Sabinov-sabinov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/sabinov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Svinná',
		'Slovensko',
		48.78583333,
		18.16305556,
		'',
		'Svinna-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Branč',
		'Slovensko',
		48.21166667,
		18.14638889,
		'',
		'Branc-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brezovica',
		'Slovensko',
		49.14444444,
		20.85,
		'',
		'Brezovica-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brezovica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bobrovník',
		'Slovensko',
		49.116388888,
		19.476388888,
		'',
		'Bobrovnik-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Beharovce',
		'Slovensko',
		49.003611111,
		20.8125,
		'',
		'Beharovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Belince',
		'Slovensko',
		48.466667,
		18.1,
		'',
		'Belince-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trávnica',
		'Slovensko',
		48.138,
		18.337,
		'',
		'Travnica-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/travnica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bohdanovce nad Trnavou',
		'Slovensko',
		48.43388889,
		17.54222222,
		'',
		'Bohdanovce%20nad%20trnavou-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bohdanovce-nad-trnavou.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bežovce',
		'Slovensko',
		48.631666666,
		22.152222222,
		'',
		'Bezovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bezovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Boľkovce',
		'Slovensko',
		48.336944444,
		19.770277777,
		'ErbBo%C4%BEkovce.gif',
		'Bolkovce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Boľ',
		'Slovensko',
		48.4691667,
		21.9425,
		'',
		'Bol-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malacky',
		'Slovensko',
		48.438055555,
		17.023611111,
		'Coat%20of%20Arms%20of%20Malacky.svg',
		'Malacky-malacky-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/malacky.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Beňadiková',
		'Slovensko',
		49.075555555,
		19.680277777,
		'',
		'Benadikova-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/benadikova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bruty',
		'Slovensko',
		47.916667,
		18.583333,
		'',
		'Bruty-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Belá-Dulice',
		'Slovensko',
		49.003333333,
		18.979722222,
		'Bel%C3%A1-Dulice-erb.png',
		'Bela-dulice-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bašovce',
		'Slovensko',
		48.632777777,
		17.796388888,
		'',
		'Basovce-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/basovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bodiná',
		'Slovensko',
		49.108333333,
		18.561944444,
		'',
		'Bodina-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovské Beharovce',
		'Slovensko',
		49.1365,
		19.5779,
		'',
		'Liptovske%20beharovce-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brezovec',
		'Slovensko',
		48.934905,
		22.387476,
		'',
		'Brezovec-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Banské',
		'Slovensko',
		48.829166666,
		21.573611111,
		'',
		'Banske-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/banske.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bartošova Lehôtka',
		'Slovensko',
		48.65388889,
		18.91027778,
		'',
		'Bartosova%20lehotka-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bretka',
		'Slovensko',
		48.487778,
		20.340833,
		'',
		'Bretka-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bretka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Beňadikovce',
		'Slovensko',
		49.233611111,
		21.546944444,
		'Benadikovce%20erb.jpg',
		'Benadikovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/benadikovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pečeňady',
		'Slovensko',
		48.482777777,
		17.719166666,
		'',
		'Pecenady-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bodzianske Lúky',
		'Slovensko',
		47.88722222,
		17.8975,
		'',
		'Bodzianske%20luky-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bodzianske-luky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bartošovce',
		'Slovensko',
		49.196388888,
		21.276111111,
		'SVK%20Obec%20Barto%C5%A1ovce%20COA.svg',
		'Bartosovce-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bartosovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vrakúň',
		'Slovensko',
		47.938888888,
		17.604166666,
		'',
		'Vrakun-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Svidník',
		'Slovensko',
		49.305555555,
		21.567777777,
		'Coat%20of%20Arms%20of%20Svidn%C3%ADk.svg',
		'Svidnik-svidnik-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/svidnik.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Borcová',
		'Slovensko',
		48.9275,
		18.838611111,
		'',
		'Borcova-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brhlovce',
		'Slovensko',
		48.215,
		18.74,
		'',
		'Brhlovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podlužany',
		'Slovensko',
		48.254166666,
		18.606944444,
		'',
		'Podluzany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Becherov',
		'Slovensko',
		49.42,
		21.310833333,
		'',
		'Becherov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/becherov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Podbranč',
		'Slovensko',
		48.7294,
		17.4464,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mníchova Lehota',
		'Slovensko',
		48.834,
		18.0619,
		'',
		'Mnichova%20lehota-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mnichova-lehota.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Banský Studenec',
		'Slovensko',
		48.45,
		18.983333333,
		'',
		'Bansky%20studenec-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bansky-studenec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bracovce',
		'Slovensko',
		48.644444444,
		21.837777777,
		'',
		'Bracovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bracovce.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Brdárka',
		'Slovensko',
		48.767222222,
		20.337777777,
		'',
		'Brdarka-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bíňovce',
		'Slovensko',
		48.504722222,
		17.480277777,
		'',
		'Binovce-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/binovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bogliarka',
		'Slovensko',
		49.278333333,
		21.151944444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bogliarka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Myjava',
		'Slovensko',
		48.757777777,
		17.568611111,
		'Coat%20of%20Arms%20of%20Myjava.svg',
		'Myjava-myjava-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/myjava.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Banská Belá',
		'Slovensko',
		48.475,
		18.935,
		'',
		'Banska%20bela-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Svätuše',
		'Slovensko',
		48.433333,
		21.916667,
		'',
		'Svatuse-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Svätá Mária',
		'Slovensko',
		48.4325,
		21.8441,
		'',
		'Svata%20maria-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svata-maria.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Klin nad Bodrogom',
		'Slovensko',
		48.384166666,
		21.724444444,
		'',
		'Klin%20nad%20bodrogom-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klin-nad-bodrogom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Trenčianske Bohuslavice',
		'Slovensko',
		48.8025,
		17.85805556,
		'',
		'Trencianske%20bohuslavice-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trencianske-bohuslavice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Novosad',
		'Slovensko',
		48.533333,
		21.733333,
		'',
		'Novosad-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/novosad.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Brestov',
		'Slovensko',
		48.8687,
		21.347,
		'',
		'Brestov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brestov.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bodovce',
		'Slovensko',
		49.111944,
		21.175,
		'',
		'Bodovce-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bodovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Buková',
		'Slovensko',
		48.542777777,
		17.397222222,
		'Bukov%C3%A1%20-%20znak.jpg',
		'Bukova-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brezovka',
		'Slovensko',
		49.270277777,
		21.422222222,
		'',
		'Brezovka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bzenov',
		'Slovensko',
		48.947777777,
		21.165833333,
		'',
		'Bzenov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bzenov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vrútky',
		'Slovensko',
		49.111666666,
		18.923611111,
		'Coat%20of%20Arms%20of%20Vr%C3%BAtky.svg',
		'Vrutky-martin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Belá nad Cirochou',
		'Slovensko',
		48.978611111,
		22.106111111,
		'',
		'Bela%20nad%20cirochou-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bela-nad-cirochou.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hnúšťa',
		'Slovensko',
		48.573611111,
		19.953055555,
		'Coat%20of%20Arms%20of%20Hn%C3%BA%C5%A1%C5%A5a.svg',
		'Hnusta-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/hnusta.svg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Belejovce',
		'Slovensko',
		49.374722222,
		21.544444444,
		'',
		'Belejovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/belejovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rimavské Janovce',
		'Slovensko',
		48.34138889,
		20.06194444,
		'Rimavsk%C3%A9%20Janovce%20erb.svg',
		'Rimavske%20janovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rimavske-janovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Prietrž',
		'Slovensko',
		48.675,
		17.441667,
		'',
		'Prietrz-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Výčapy-Opatovce',
		'Slovensko',
		48.40805556,
		18.08333333,
		'',
		'Vycapy%20opatovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vojkovce',
		'Slovensko',
		48.955556,
		20.861111,
		'',
		'Vojkovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vojkovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Abrahám',
		'Slovensko',
		48.25,
		17.616666666,
		'',
		'Abraham-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/abraham.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Očkov',
		'Slovensko',
		48.65,
		17.763889,
		'',
		'Ockov-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pečenice',
		'Slovensko',
		48.2981,
		18.7725,
		'',
		'Pecenice-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrádok',
		'Slovensko',
		48.697222,
		17.883333,
		'',
		'Hradok-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vydrany',
		'Slovensko',
		48.016666666,
		17.5875,
		'',
		'Vydrany-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Trakany',
		'Slovensko',
		48.3925,
		22.0939,
		'',
		'Velke%20trakany-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-trakany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kuklov',
		'Slovensko',
		48.640556,
		17.066667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kuklov.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Krásnohorská Dlhá Lúka',
		'Slovensko',
		48.61666667,
		20.58333333,
		'',
		'Krasnohorska%20dlha%20luka-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krasnohorska-dlha-luka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Roštár',
		'Slovensko',
		48.691667,
		20.35,
		'',
		'Rostar-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rostar.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kuzmice',
		'Slovensko',
		48.58138889,
		18.105,
		'',
		'Kuzmice-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Huty',
		'Slovensko',
		49.219444,
		19.566667,
		'',
		'Huty-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/huty.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Trebichava',
		'Slovensko',
		48.822405555,
		18.300002777,
		'',
		'Trebichava-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trebichava.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pastovce',
		'Slovensko',
		47.966666666,
		18.766666666,
		'',
		'Pastovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pastovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Ves nad Váhom',
		'Slovensko',
		48.73333333,
		17.88333333,
		'',
		'Nova%20ves%20nad%20vahom-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Povoda',
		'Slovensko',
		47.973611111,
		17.641666666,
		'',
		'Povoda-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Orávka',
		'Slovensko',
		48.309722222,
		20.194444444,
		'',
		'Oravka-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rokytov pri Humennom',
		'Slovensko',
		49.09805556,
		21.99055556,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trenčianska Turná',
		'Slovensko',
		48.85,
		18.01944444,
		'',
		'Stratena-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trencianska-turna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šelpice',
		'Slovensko',
		48.433333,
		17.533333,
		'',
		'Selpice-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/selpice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pohorelá',
		'Slovensko',
		48.865277777,
		20.018333333,
		'Erb%20pohorela.jpg',
		'Pohorela-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pohorela.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Topoľníky',
		'Slovensko',
		47.966666666,
		17.783333333,
		'',
		'Topolniky-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/topolniky.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ivanka pri Nitre',
		'Slovensko',
		48.23777778,
		18.11805556,
		'',
		'Ivanka%20pri%20nitre-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ivanka-pri-nitre.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lúčky',
		'Slovensko',
		49.128055555,
		19.403333333,
		'',
		'Lucky-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lucky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľovičove Kračany',
		'Slovensko',
		47.9875,
		17.554166666,
		'',
		'Kralovicove%20kracany-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kralovicove-kracany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dobrá Voda',
		'Slovensko',
		48.597222222,
		17.538888888,
		'',
		'Dobra%20voda-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dobra-voda.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Chorváty',
		'Slovensko',
		48.566111111,
		20.873055555,
		'',
		'Chorvaty-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Peder',
		'Slovensko',
		48.579167,
		20.95,
		'',
		'Peder-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lehota pod Vtáčnikom',
		'Slovensko',
		48.69527778,
		18.60472222,
		'',
		'Lehota%20pod%20vtacnikom-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lúčina',
		'Slovensko',
		48.892222,
		21.430556,
		'',
		'Lucina-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Potvorice',
		'Slovensko',
		48.688889,
		17.847222,
		'',
		'Potvorice-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nemcovce',
		'Slovensko',
		49.209722222,
		21.438055555,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vojka',
		'Slovensko',
		48.4625,
		21.9147,
		'',
		'Vojka-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vojka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Kokava',
		'Slovensko',
		49.09027778,
		19.81888889,
		'',
		'Liptovska%20kokava-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovska-kokava.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Jesenské',
		'Slovensko',
		48.1636,
		18.41,
		'',
		'Jesenske-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mokrance',
		'Slovensko',
		48.597222,
		21.016667,
		'',
		'Mokrance-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Letničie',
		'Slovensko',
		48.7125,
		17.178055555,
		'',
		'Letnicie-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/letnicie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krásnohorské Podhradie',
		'Slovensko',
		48.65333333,
		20.59722222,
		'',
		'Krasnohorske%20podhradie-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Drahovce',
		'Slovensko',
		48.51777778,
		17.805,
		'',
		'Drahovce-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drahovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čalovec',
		'Slovensko',
		47.817778,
		17.984444,
		'',
		'Calovec-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/calovec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Macov',
		'Slovensko',
		48.020833333,
		17.427777777,
		'',
		'Macov-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chudá Lehota',
		'Slovensko',
		48.65,
		18.2,
		'',
		'Chuda%20lehota-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chuda-lehota.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pastuchov',
		'Slovensko',
		48.425,
		17.87777778,
		'',
		'Pastuchov-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ratková',
		'Slovensko',
		48.59166667,
		20.09444444,
		'',
		'Ratkova-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Svinica',
		'Slovensko',
		48.73166667,
		21.45972222,
		'',
		'Svinica-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svinica.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Podhradie',
		'Slovensko',
		48.66055556,
		18.05111111,
		'',
		'Podhradie-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vrbovce',
		'Slovensko',
		48.799166666,
		17.468611111,
		'',
		'Vrbovce-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľová nad Váhom',
		'Slovensko',
		48.16888889,
		17.84416667,
		'',
		'Kralova%20nad%20vahom-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kralova-nad-vahom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nitrianske Hrnčiarovce',
		'Slovensko',
		48.333333333,
		18.133333333,
		'',
		'Nitrianske%20hrnciarovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ostrov',
		'Slovensko',
		48.62916667,
		17.76583333,
		'',
		'Ostrov-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ostrov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vlčany',
		'Slovensko',
		48.03222222,
		17.94666667,
		'',
		'Vlcany-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vlcany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Polianka',
		'Slovensko',
		48.72611111,
		17.58,
		'',
		'Polianka-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pečovská Nová Ves',
		'Slovensko',
		49.133333333,
		21.05,
		'',
		'Pecovska%20nova%20ves-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lúka',
		'Slovensko',
		48.65694444,
		17.87861111,
		'',
		'Luka-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/luka.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Slatvina',
		'Slovensko',
		48.961111,
		20.841667,
		'',
		'Slatvina-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Havka',
		'Slovensko',
		49.344444,
		20.405278,
		'',
		'Havka-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Markušovce',
		'Slovensko',
		48.91555556,
		20.62611111,
		'',
		'Markusovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Papradno',
		'Slovensko',
		49.22972222,
		18.41027778,
		'Papradno-erb.png',
		'Papradno-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/papradno.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenská Nová Ves',
		'Slovensko',
		48.291666666,
		17.533333333,
		'',
		'Slovenska%20nova%20ves-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rimavská Baňa',
		'Slovensko',
		48.51111111,
		19.94166667,
		'',
		'Rimavska%20bana-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rimavska-bana.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jalovec',
		'Slovensko',
		49.13611111,
		19.62944444,
		'',
		'Jalovec-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jalovec.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Omšenie',
		'Slovensko',
		48.90138889,
		18.22527778,
		'',
		'Omsenie-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/omsenie.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Ripňany',
		'Slovensko',
		48.47722222,
		17.98305556,
		'',
		'Male%20ripnany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vozokany',
		'Slovensko',
		48.10444444,
		17.68888889,
		'',
		'Vozokany-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Modra nad Cirochou',
		'Slovensko',
		48.94444444,
		22.04166667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Hradná',
		'Slovensko',
		48.756666666,
		18.166111111,
		'',
		'Mala%20hradna-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hiadeľ',
		'Slovensko',
		48.80944444,
		19.31583333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kostolné',
		'Slovensko',
		48.73277778,
		17.70638889,
		'',
		'Kostolne-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vavrišovo',
		'Slovensko',
		49.068888888,
		19.756944444,
		'',
		'Vavrisovo-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vavrisovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Košický Klečenov',
		'Slovensko',
		48.75,
		21.51666667,
		'',
		'Kosicky%20klecenov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosicky-klecenov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sedliacka Dubová',
		'Slovensko',
		49.26,
		19.43,
		'Erb%20obce%20Sedliacka%20Dubov%C3%A1.jpg',
		'Sedliacka%20dubova-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sedliacka-dubova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Urmince',
		'Slovensko',
		48.533888888,
		18.097777777,
		'',
		'Urmince-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Modrany',
		'Slovensko',
		47.822222,
		18.353056,
		'',
		'Modrany-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/modrany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Koválov',
		'Slovensko',
		48.705555555,
		17.281388888,
		'',
		'Kovalov-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kovalov.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dvory nad Žitavou',
		'Slovensko',
		47.99333333,
		18.26416667,
		'Udvard.svg',
		'Dvory%20nad%20zitavou-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dvory-nad-zitavou.svg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Valaská Dubová',
		'Slovensko',
		49.14194444,
		19.2925,
		'',
		'Valaska%20dubova-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/valaska-dubova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lipovník',
		'Slovensko',
		48.62861111,
		20.62083333,
		'',
		'Lipovnik-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mad',
		'Slovensko',
		47.95416667,
		17.65833333,
		'',
		'Mad-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mad.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Michal na Ostrove',
		'Slovensko',
		48.023888888,
		17.511944444,
		'',
		'Michal%20na%20ostrove-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/michal-na-ostrove.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Zálužie',
		'Slovensko',
		48.43666667,
		17.98583333,
		'',
		'Male%20zaluzie-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-zaluzie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sebedražie',
		'Slovensko',
		48.73055556,
		18.62222222,
		'',
		'Sebedrazie-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kamenec pod Vtáčnikom',
		'Slovensko',
		48.67277778,
		18.54861111,
		'Coat%20of%20Arms%20of%20Kamenec%20pod%20Vt%C3%A1%C4%8Dnikom.svg',
		'Kamenec%20pod%20vtacnikom-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kamenec-pod-vtacnikom.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kľúčovec',
		'Slovensko',
		47.794444444,
		17.716666666,
		'Erb%20Klucovec.gif',
		'Klucovec-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klucovec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Hoste',
		'Slovensko',
		48.7,
		18.13333333,
		'',
		'Male%20hoste-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brezovička',
		'Slovensko',
		49.12861111,
		20.85472222,
		'',
		'Brezovicka-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brezovicka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Svodín',
		'Slovensko',
		47.91444444,
		18.50055556,
		'',
		'Svodin-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svodin.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hôrka nad Váhom',
		'Slovensko',
		48.721111111,
		17.892222222,
		'',
		'Horka%20nad%20vahom-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horka-nad-vahom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovské Revúce',
		'Slovensko',
		48.93055556,
		19.20277778,
		'',
		'Liptovske%20revuce-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Uhrovské Podhradie',
		'Slovensko',
		48.7636,
		18.3797,
		'',
		'Uhrovske%20podhradie-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Plášťovce',
		'Slovensko',
		48.166666666,
		18.983333333,
		'Plastovce-coat.gif',
		'Plastovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plastovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Motešice',
		'Slovensko',
		48.83055556,
		18.18611111,
		'',
		'Motesice-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Janice',
		'Slovensko',
		48.279167,
		20.213889,
		'',
		'Janice-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/janice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kyselica',
		'Slovensko',
		47.997222222,
		17.408333333,
		'',
		'Kyselica-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kyselica.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľovce',
		'Slovensko',
		48.803333,
		21.33,
		'',
		'Kralovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kralovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Chtelnica',
		'Slovensko',
		48.56944444,
		17.625,
		'',
		'Chtelnica-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chtelnica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Parchovany',
		'Slovensko',
		48.75277778,
		21.71388889,
		'',
		'Parchovany-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Oľšavce',
		'Slovensko',
		49.2037,
		21.3834,
		'',
		'Olsavce-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Semerovce',
		'Slovensko',
		48.125,
		18.8779,
		'',
		'Horne%20semerovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-semerovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ardovo',
		'Slovensko',
		48.533333,
		20.416667,
		'',
		'Ardovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ardovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nové Zámky',
		'Slovensko',
		47.9859797,
		18.1632228,
		'Coat%20of%20Arms%20of%20Nov%C3%A9%20Z%C3%A1mky.svg',
		'Nove%20zamky-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/nove-zamky.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Strečno',
		'Slovensko',
		49.18888889,
		18.86527778,
		'',
		'Strecno-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Klátova Nová Ves',
		'Slovensko',
		48.56416667,
		18.30583333,
		'',
		'Klatova%20nova%20ves-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Štiavnička',
		'Slovensko',
		49.06972222,
		19.34277778,
		'',
		'Stiavnicka-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stiavnicka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rad',
		'Slovensko',
		48.46666667,
		21.86666667,
		'',
		'Rad-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rad.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jastrabie nad Topľou',
		'Slovensko',
		48.93888889,
		21.60416667,
		'',
		'Jastrabie%20nad%20toplou-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jastrabie-nad-toplou.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vieska nad Blhom',
		'Slovensko',
		48.351388888,
		20.198333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trnavá Hora',
		'Slovensko',
		48.58888889,
		18.95277778,
		'',
		'Trnava%20hora-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabová Roztoka',
		'Slovensko',
		48.879166666,
		22.301111111,
		'',
		'Hrabova%20roztoka-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Smrdáky',
		'Slovensko',
		48.7231,
		17.3006,
		'',
		'Smrdaky-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Kručov',
		'Slovensko',
		49.1689,
		21.4353,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-krucov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Večelkov',
		'Slovensko',
		48.1623,
		19.9346,
		'',
		'Vecelkov-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vecelkov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hromoš',
		'Slovensko',
		49.255,
		20.794444,
		'',
		'Hromos-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hromos.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišský Štiavnik',
		'Slovensko',
		49.21583333,
		21.56888889,
		'Erb%20obce%20Sarisky%20Stiavnik.jpg',
		'Sarissky%20stiavnik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sarissky-stiavnik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Košeca',
		'Slovensko',
		49.00972222,
		18.26166667,
		'Erbkoseca.jpg',
		'Koseca-ilava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/koseca.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Černina',
		'Slovensko',
		49.0523,
		21.823,
		'',
		'Cernina-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cernina.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Buzica',
		'Slovensko',
		48.53194444,
		21.07583333,
		'',
		'Buzica-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lendak',
		'Slovensko',
		49.244166666,
		20.355555555,
		'Lendak%20CoA.png',
		'Lendak-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lendak.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mníšek nad Popradom',
		'Slovensko',
		49.41333333,
		20.71472222,
		'',
		'Mnisek%20nad%20popradom-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mnisek-nad-popradom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Demänovská Dolina',
		'Slovensko',
		48.97027778,
		19.58194444,
		'Coat%20of%20Arms%20of%20Dem%C3%A4novsk%C3%A1%20Dolina.svg',
		'Demanovska%20dolina-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/demanovska-dolina.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hričovské Podhradie',
		'Slovensko',
		49.22138889,
		18.62222222,
		'',
		'Hricovske%20podhradie-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hricovske-podhradie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Topoľčianky',
		'Slovensko',
		48.418888888,
		18.411944444,
		'',
		'Topolcianky-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/topolcianky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Marianka',
		'Slovensko',
		48.24805556,
		17.06,
		'',
		'Marianka-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/marianka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sása',
		'Slovensko',
		48.4361,
		19.1333,
		'',
		'Sasa-zvolen-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sasa.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Oravská Poruba',
		'Slovensko',
		49.1944,
		19.2667,
		'',
		'Oravska%20poruba-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šarovce',
		'Slovensko',
		48.1,
		18.633333333,
		'',
		'Sarovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sarovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Volica',
		'Slovensko',
		49.154722,
		21.919167,
		'',
		'Volica-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/volica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tureň',
		'Slovensko',
		48.19111111,
		17.38944444,
		'',
		'Turen-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turen.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Mokrý Háj',
		'Slovensko',
		48.8118,
		17.2454,
		'',
		'Mokry%20haj-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mokry-haj.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lackov',
		'Slovensko',
		48.320555555,
		19.186666666,
		'',
		'Lackov-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ruská Poruba',
		'Slovensko',
		49.14,
		21.791111111,
		'Erb%20Ruska%20Poruba.jpg',
		'Ruska%20poruba-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ruska-poruba.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Blatná Polianka',
		'Slovensko',
		48.693611111,
		22.109444444,
		'',
		'Blatna%20polianka-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ludanice',
		'Slovensko',
		48.5,
		18.11805556,
		'',
		'Ludanice-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vráble',
		'Slovensko',
		48.25,
		18.316666666,
		'Coat%20of%20Arms%20of%20Vr%C3%A1ble.svg',
		'Vrable-nitra-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/vrable.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Vozokany',
		'Slovensko',
		48.32083333,
		18.4125,
		'',
		'Velke%20vozokany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-vozokany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Bošáca',
		'Slovensko',
		48.878611111,
		17.795833333,
		'ErbNB1.png',
		'Nova%20bosaca-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ratkovská Suchá',
		'Slovensko',
		48.5793,
		20.0694,
		'',
		'Ratkovska%20sucha-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ratkovska-sucha.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Oľdza',
		'Slovensko',
		48.086111111,
		17.420833333,
		'',
		'Oldza-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oldza.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kiarov',
		'Slovensko',
		48.108333,
		19.406667,
		'',
		'Kiarov-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kiarov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Baňa',
		'Slovensko',
		48.424444444,
		18.639166666,
		'Coa%20Slovakia%20Town%20%C3%9Ajb%C3%A1nya.svg',
		'Nova%20bana-zarnovica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/nova-bana.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Širkovce',
		'Slovensko',
		48.291666666,
		20.084444444,
		'',
		'Sirkovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Železná Breznica',
		'Slovensko',
		48.6167,
		19.0125,
		'Zelezna%20Breznica.jpg',
		'Zelezna%20breznica-zvolen-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zelezna-breznica.jpg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Trakovice',
		'Slovensko',
		48.43916667,
		17.70861111,
		'',
		'Trakovice-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trakovice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhá',
		'Slovensko',
		48.41277778,
		17.42861111,
		'',
		'Dlha-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dlha.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Turecká',
		'Slovensko',
		48.84861111,
		19.08611111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turecka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Fačkov',
		'Slovensko',
		49.016666666,
		18.6,
		'',
		'Fackov-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovský Mikuláš',
		'Slovensko',
		49.081111111,
		19.618055555,
		'Coat%20of%20Arms%20of%20Liptovsk%C3%BD%20Mikul%C3%A1%C5%A1.svg',
		'Liptovsky%20mikulas-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/liptovsky-mikulas.svg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Kubín',
		'Slovensko',
		49.184166666,
		19.315833333,
		'',
		'Vysny%20kubin-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Klátov',
		'Slovensko',
		48.7444,
		21.1244,
		'',
		'Vysny%20klatov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-klatov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Muránska Huta',
		'Slovensko',
		48.777222222,
		20.112777777,
		'',
		'Muranska%20huta-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rožňava',
		'Slovensko',
		48.658611111,
		20.531388888,
		'Coa%20Slovakia%20Town%20Ro%C5%BE%C5%88ava.svg',
		'Flag%20of%20Rozsny%C3%B3%20%281941%29.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/roznava.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hubošovce',
		'Slovensko',
		49.096111,
		21.205,
		'',
		'Hubosovce-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hubosovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Malá nad Hronom',
		'Slovensko',
		47.85,
		18.68333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mala-nad-hronom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lúčnica nad Žitavou',
		'Slovensko',
		48.21472222,
		18.285,
		'',
		'Lucnica%20nad%20zitavou-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lucnica-nad-zitavou.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Hrabovec',
		'Slovensko',
		48.854444444,
		21.753611111,
		'Coat%20of%20arms%20of%20Ni%C5%BEn%C3%BD%20Hrabovec.png',
		'Nizny%20hrabovec-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-hrabovec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Tašuľa',
		'Slovensko',
		48.658333,
		22.166667,
		'',
		'Tasula-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tasula.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Králiky',
		'Slovensko',
		48.733333,
		19.036667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kraliky.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Osturňa',
		'Slovensko',
		49.33472222,
		20.24166667,
		'',
		'Osturna-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kamanová',
		'Slovensko',
		48.469722,
		18.1,
		'',
		'Devicie-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Údol',
		'Slovensko',
		49.291667,
		20.808333,
		'',
		'Udol-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Prečín',
		'Slovensko',
		49.085277777,
		18.519722222,
		'',
		'Precin-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vidiná',
		'Slovensko',
		48.35972222,
		19.65416667,
		'',
		'Vidina-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vidina.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bošany',
		'Slovensko',
		48.580555555,
		18.247222222,
		'Coat%20of%20Arms%20of%20Bo%C5%A1any.svg',
		'Bosany-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bosany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Sološnica',
		'Slovensko',
		48.46388889,
		17.23055556,
		'Coat%20of%20Arms%20of%20Solo%C5%A1nica.svg',
		'Solosnica-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/solosnica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Socovce',
		'Slovensko',
		48.95,
		18.8687,
		'',
		'Socovce-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/socovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Horný Bar',
		'Slovensko',
		47.947222222,
		17.463333333,
		'',
		'Horny%20bar-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horny-bar.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Beckov',
		'Slovensko',
		48.789444444,
		17.895,
		'Coat%20of%20Arms%20of%20Beckov.svg',
		'Beckov-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/beckov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Biel',
		'Slovensko',
		48.407777777,
		22.054722222,
		'',
		'Biel-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hontianske Tesáre',
		'Slovensko',
		48.20166667,
		18.92111111,
		'Coat%20of%20Hontianske%20Tes%C3%A1re%20.png',
		'Hontianske%20tesare-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hontianske-tesare.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pukanec',
		'Slovensko',
		48.353333333,
		18.722777777,
		'',
		'Pukanec-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Streženice',
		'Slovensko',
		49.108333,
		18.3075,
		'',
		'Strezenice-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/strezenice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Polianka',
		'Slovensko',
		49.4042,
		21.4023,
		'Coat%20of%20Arms%20of%20Ni%C5%BEn%C3%A1%20Polianka.svg',
		'Nizna%20polianka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-polianka.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Prestavlky',
		'Slovensko',
		48.58666667,
		18.75861111,
		'',
		'Prestavlky-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dobšiná',
		'Slovensko',
		48.820555555,
		20.3675,
		'Coa%20Slovakia%20Town%20Dobsina.svg',
		'Dobsina-roznava-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/dobsina.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bellova Ves',
		'Slovensko',
		48.083333333,
		17.516666666,
		'',
		'Bellova%20ves-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Komárnik',
		'Slovensko',
		49.402093,
		21.705279,
		'Vysny%20Komarnik%20erb.JPG',
		'Vysny%20komarnik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-komarnik.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pušovce',
		'Slovensko',
		49.086111,
		21.408333,
		'',
		'Pusovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pusovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Betliar',
		'Slovensko',
		48.7025,
		20.506389,
		'',
		'Betliar-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/betliar.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ruskov',
		'Slovensko',
		48.68222222,
		21.4325,
		'Coat%20of%20arms%20of%20Ruskov.png',
		'Ruskov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brezolupy',
		'Slovensko',
		48.701388888,
		18.300555555,
		'',
		'Brezolupy-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Holiare',
		'Slovensko',
		47.82777778,
		17.81444444,
		'',
		'Holiare-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/holiare.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Brodzany',
		'Slovensko',
		48.60833333,
		18.34166667,
		'',
		'Brodzany-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Lodina',
		'Slovensko',
		48.8771,
		21.1338,
		'',
		'Mala%20lodina-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čaka',
		'Slovensko',
		48.041666666,
		18.473611111,
		'',
		'Caka-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Starina',
		'Slovensko',
		49.325555555,
		20.827777777,
		'',
		'Starina-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malženice',
		'Slovensko',
		48.45,
		17.675,
		'',
		'Malzenice-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lazy pod Makytou',
		'Slovensko',
		49.22805556,
		18.21416667,
		'',
		'Lazy%20pod%20makytou-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čaradice',
		'Slovensko',
		48.3589722,
		18.5090722,
		'',
		'Caradice-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/caradice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Devičie',
		'Slovensko',
		48.308333,
		19.025278,
		'',
		'Devicie-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrišovce',
		'Slovensko',
		48.94444444,
		20.90972222,
		'Erb%20Hri%C5%A1ovce.gif',
		'Hrisovce-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrisovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lovce',
		'Slovensko',
		48.444444,
		18.3625,
		'Lovce.jpg',
		'Lovce-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Olcnava',
		'Slovensko',
		48.926389,
		20.753611,
		'',
		'Olcnava-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jurová',
		'Slovensko',
		47.933333333,
		17.523888888,
		'',
		'Jurova-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dohňany',
		'Slovensko',
		49.14694444,
		18.28805556,
		'',
		'Dohnany-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nováky',
		'Slovensko',
		48.716666666,
		18.533333333,
		'Coat%20of%20Arms%20of%20Nov%C3%A1ky.svg',
		'Novaky-prievidza-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/novaky.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Drienčany',
		'Slovensko',
		48.481667,
		20.071389,
		'',
		'Driencany-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Drábsko',
		'Slovensko',
		48.650278,
		19.653056,
		'',
		'Drabsko-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Župkov',
		'Slovensko',
		48.533333,
		18.633333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zupkov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rajec',
		'Slovensko',
		49.083333333,
		18.633333333,
		'Coat%20of%20Arms%20of%20Rajec.svg',
		'Rajec-zilina-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/rajec.svg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Dukovce',
		'Slovensko',
		49.121389,
		21.418056,
		'Dukovce%20erb.jpg',
		'Dukovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dukovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Potok',
		'Slovensko',
		48.56,
		20.05138889,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slovany',
		'Slovensko',
		48.9725,
		18.821666666,
		'',
		'Slovany-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čukalovce',
		'Slovensko',
		49.102777777,
		22.17,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tornaľa',
		'Slovensko',
		48.416666666,
		20.333333333,
		'Coat%20of%20Arms%20of%20Torna%C4%BEa.svg',
		'Tornala-revuca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/tornala.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dežerice',
		'Slovensko',
		48.76277778,
		18.21416667,
		'',
		'Dezerice-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dezerice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dargov',
		'Slovensko',
		48.731389,
		21.584722,
		'',
		'Dargov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dargov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Borinka',
		'Slovensko',
		48.262585277,
		17.086006666,
		'SVK%20Borinka%20COA.jpg',
		'Borinka-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/borinka.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Drienovo',
		'Slovensko',
		48.233333,
		19.066667,
		'',
		'Drienovo-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vieska',
		'Slovensko',
		48.002777777,
		17.528055555,
		'',
		'Vieska-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hronsek',
		'Slovensko',
		48.649416666,
		19.156944444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dunajská Lužná',
		'Slovensko',
		48.083056,
		17.260556,
		'Erb%20luzna.jpg',
		'Dunajska%20luzna-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dunajska-luzna.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dunajský Klátov',
		'Slovensko',
		48.035277777,
		17.691666666,
		'',
		'Dunajsky%20klatov-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dunajsky-klatov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čučma',
		'Slovensko',
		48.6913,
		20.539,
		'',
		'Cucma-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cucma.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hermanovce nad Topľou',
		'Slovensko',
		48.9825,
		21.5089,
		'',
		'Hermanovce%20nad%20toplou-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Spišský Štvrtok',
		'Slovensko',
		49.001944444,
		20.467777777,
		'',
		'Spissky%20stvrtok-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spissky-stvrtok.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Malinová',
		'Slovensko',
		48.85333333,
		18.61555556,
		'Wappen%20Malinova.jpg',
		'Malinova-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/malinova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Huta',
		'Slovensko',
		48.474166666,
		19.344166666,
		'',
		'Stara%20huta-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dubovec',
		'Slovensko',
		48.293611111,
		20.153888888,
		'',
		'Dubovec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dobroslava',
		'Slovensko',
		49.364166666,
		21.615833333,
		'Dobroslava1.JPG',
		'Dobroslava-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dobroslava.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dražkovce',
		'Slovensko',
		49.05,
		18.957777777,
		'',
		'Drazkovce-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drazkovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Boldog',
		'Slovensko',
		48.23694444,
		17.42055556,
		'',
		'Boldog-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/boldog.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ihráč',
		'Slovensko',
		48.655833,
		18.951667,
		'',
		'Ihrac-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stožok',
		'Slovensko',
		48.53083333,
		19.35805556,
		'',
		'Stozok-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stozok.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Drnava',
		'Slovensko',
		48.638611,
		20.654722,
		'',
		'Drnava-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drnava.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Modrý Kameň',
		'Slovensko',
		48.240555555,
		19.334444444,
		'Coat%20of%20arms%20of%20Modr%C3%BD%20Kame%C5%88.png',
		'Modry%20kamen-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dobrohošť',
		'Slovensko',
		47.982222222,
		17.360833333,
		'',
		'Dobrohost-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krokava',
		'Slovensko',
		48.6298,
		20.0266,
		'',
		'Krokava-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jabloň',
		'Slovensko',
		49.066111111,
		21.979722222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Blatné',
		'Slovensko',
		48.26555556,
		17.42083333,
		'',
		'Blatne-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/blatne.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Drietoma',
		'Slovensko',
		48.891666666,
		17.961388888,
		'',
		'Drietoma-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drietoma.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dubové',
		'Slovensko',
		48.50472222,
		19.04527778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubove.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Daletice',
		'Slovensko',
		49.033333333,
		21.066666666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pavlice',
		'Slovensko',
		48.25833333,
		17.57777778,
		'',
		'Pavlice-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pavlice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Cabov',
		'Slovensko',
		48.805555555,
		21.633888888,
		'',
		'Cabov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čekovce',
		'Slovensko',
		48.350833333,
		19.121666666,
		'',
		'Cekovce-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cekovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ducové',
		'Slovensko',
		48.62777778,
		17.86805556,
		'',
		'Ducove-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ducove.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Most pri Bratislave',
		'Slovensko',
		48.14083333,
		17.26944444,
		'Znak%20maly.gif',
		'Most%20pri%20bratislave-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/most-pri-bratislave.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Jezersko',
		'Slovensko',
		49.299166666,
		20.335277777,
		'',
		'Jezersko-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zemianske Podhradie',
		'Slovensko',
		48.8394,
		17.8347,
		'Zemianske%20Podhradie%2C%20znak.gif',
		'Zemianske%20podhradie-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemianske-podhradie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Myslina',
		'Slovensko',
		48.944444,
		21.85,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/myslina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zákopčie',
		'Slovensko',
		49.40583333,
		18.73166667,
		'',
		'Zakopcie-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zakopcie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Chrťany',
		'Slovensko',
		48.291388888,
		19.460833333,
		'',
		'Chrtany-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kvetoslavov',
		'Slovensko',
		48.058333333,
		17.341666666,
		'',
		'Kvetoslavov-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Drženice',
		'Slovensko',
		48.283333333,
		18.7,
		'',
		'Drzenice-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drzenice.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kovarce',
		'Slovensko',
		48.4975,
		18.156666666,
		'',
		'Kovarce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Debraď',
		'Slovensko',
		48.65361111,
		20.97583333,
		'',
		'Debrad-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pusté Sady',
		'Slovensko',
		48.31666667,
		17.83333333,
		'',
		'Puste%20sady-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pravica',
		'Slovensko',
		48.316944444,
		19.457222222,
		'',
		'Pravica-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čakanovce',
		'Slovensko',
		48.213333333,
		19.813611111,
		'',
		'Cakanovce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cakanovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Držkovce',
		'Slovensko',
		48.5425,
		20.236667,
		'',
		'Drzkovce-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drzkovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kajal',
		'Slovensko',
		48.183333,
		17.783333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kajal.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Orechová Potôň',
		'Slovensko',
		48.018333333,
		17.535,
		'Erb%20Orechova%20Poton.jpg',
		'Orechova%20poton-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/orechova-poton.jpg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dúbravica',
		'Slovensko',
		48.6775,
		19.271944,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubravica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dúbravka',
		'Slovensko',
		48.63833333,
		21.89194444,
		'',
		'Dubravka-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubravka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Drážovce',
		'Slovensko',
		48.251667,
		18.906944,
		'',
		'Drazovce-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drazovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nýrovce',
		'Slovensko',
		48.016666666,
		18.583333333,
		'',
		'Nyrovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nyrovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vinohrady nad Váhom',
		'Slovensko',
		48.30833333,
		17.76388889,
		'',
		'Vinohrady%20nad%20vahom-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krásno nad Kysucou',
		'Slovensko',
		49.397777777,
		18.836388888,
		'Coat%20of%20arms%20of%20Kr%C3%A1sno%20nad%20Kysucou.jpg',
		'Krasno%20nad%20kysucou-cadca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/krasno-nad-kysucou.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Brezany',
		'Slovensko',
		48.97777778,
		21.10833333,
		'SVK%20Brezany%20COA.jpg',
		'Brezany-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brezany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Divín',
		'Slovensko',
		48.450555555,
		19.532777777,
		'',
		'Divin-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/divin.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Jahodná',
		'Slovensko',
		48.05,
		17.702777777,
		'',
		'Jahodna-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jahodna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Domadice',
		'Slovensko',
		48.183333333,
		18.783333333,
		'',
		'Domadice-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dedačov',
		'Slovensko',
		49.033611,
		21.974167,
		'',
		'Dedacov-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dedacov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Dedinka',
		'Slovensko',
		48.18805556,
		17.35861111,
		'Nderb.gif',
		'Nova%20dedinka-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-dedinka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nitrianske Rudno',
		'Slovensko',
		48.79722222,
		18.47638889,
		'',
		'Nitrianske%20rudno-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Davidov',
		'Slovensko',
		48.826111111,
		21.632222222,
		'',
		'Davidov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/davidov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Stretava',
		'Slovensko',
		48.644444,
		22,
		'',
		'Stretava-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stretava.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Plavecké Podhradie',
		'Slovensko',
		48.48611111,
		17.26277778,
		'Coat%20of%20Arms%20of%20Plaveck%C3%A9%20Podhradie.svg',
		'Plavecke%20podhradie-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plavecke-podhradie.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Poliakovce',
		'Slovensko',
		49.254167,
		21.405556,
		'',
		'Poliakovce-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Breznica',
		'Slovensko',
		49.16111111,
		21.66194444,
		'Coat%20of%20arms%20of%20Breznica.png',
		'Breznica-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/breznica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nitrianska Blatnica',
		'Slovensko',
		48.55277778,
		17.96666667,
		'',
		'Nitrianska%20blatnica-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nitrianska-blatnica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čáry',
		'Slovensko',
		48.65,
		17.1,
		'',
		'Cary-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cary.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Demandice',
		'Slovensko',
		48.125833333,
		18.781944444,
		'',
		'Demandice-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/demandice.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Siladice',
		'Slovensko',
		48.35833333,
		17.74166667,
		'',
		'Siladice-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/siladice.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Koceľovce',
		'Slovensko',
		48.71,
		20.342778,
		'',
		'Kocelovce-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kocelovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Podzámčok',
		'Slovensko',
		48.5,
		19.099444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brodské',
		'Slovensko',
		48.69138889,
		17.01277778,
		'',
		'Brodske-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brodske.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čerhov',
		'Slovensko',
		48.461667,
		21.640556,
		'%C4%8Cerhov%20erb.gif',
		'Cerhov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cerhov.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Haluzice',
		'Slovensko',
		48.823,
		17.8657,
		'',
		'Haluzice-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/haluzice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Roškovce',
		'Slovensko',
		49.2396,
		21.8478,
		'',
		'Roskovce-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Komárany',
		'Slovensko',
		48.921111111,
		21.64,
		'',
		'Komarany-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/komarany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lieskovany',
		'Slovensko',
		48.927778,
		20.6,
		'',
		'Lieskovany-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lieskovany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Lefantovce',
		'Slovensko',
		48.416666666,
		18.116666666,
		'',
		'Dolne%20lefantovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mikulášová',
		'Slovensko',
		49.383333,
		21.391667,
		'',
		'Mikulasova-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Slaná',
		'Slovensko',
		48.725,
		20.41111111,
		'',
		'Nizna%20slana-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-slana.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kátlovce',
		'Slovensko',
		48.526666666,
		17.609166666,
		'',
		'Katlovce-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kotešová',
		'Slovensko',
		49.2448,
		18.5993,
		'',
		'Kotesova-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhoňa',
		'Slovensko',
		49.403333,
		21.568611,
		'Dlhona%20erb.jpg',
		'Dlhona-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dlhona.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Jedľová',
		'Slovensko',
		49.338055555,
		21.5575,
		'',
		'Nizna%20jedlova-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-jedlova.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Jasenie',
		'Slovensko',
		48.836388888,
		19.46,
		'',
		'Jasenie-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jasenie.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lehôtka pod Brehmi',
		'Slovensko',
		48.5421,
		18.80597778,
		'',
		'Lehotka%20pod%20brehmi-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Harmanec',
		'Slovensko',
		48.79166667,
		19.08333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/harmanec.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Prosiek',
		'Slovensko',
		49.1458,
		19.5017,
		'',
		'Prosiek-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prosiek.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Orešany',
		'Slovensko',
		48.43888889,
		17.42833333,
		'Dolne%20oresany%201032%202061.jpg',
		'Dolne%20oresany-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-oresany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhé Stráže',
		'Slovensko',
		49.0259,
		20.5212,
		'',
		'Dlhe%20straze-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dlhe-straze.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zatín',
		'Slovensko',
		48.475,
		21.9,
		'',
		'Zatin-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jakubov',
		'Slovensko',
		48.413889,
		16.925,
		'Erb%20sk%20jakubov.jpg',
		'Jakubov-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jakubov.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Lesná',
		'Slovensko',
		49.1224,
		20.2674,
		'',
		'Nova%20lesna-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Trhovište',
		'Slovensko',
		48.46666667,
		17.86666667,
		'',
		'Horne%20trhoviste-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ordzovany',
		'Slovensko',
		49.033333,
		20.786111,
		'',
		'Ordzovany-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Ozorovce',
		'Slovensko',
		48.6629,
		21.6117,
		'',
		'Velke%20ozorovce-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-ozorovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Rybnica',
		'Slovensko',
		48.754166666,
		22.152222222,
		'',
		'Nizna%20rybnica-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hatné',
		'Slovensko',
		49.186111,
		18.383333,
		'',
		'Hatne-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hatne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kalša',
		'Slovensko',
		48.612778,
		21.526944,
		'',
		'Kalsa-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenské Krivé',
		'Slovensko',
		49.0715,
		22.0044,
		'',
		'Slovenske%20krive-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Obdokovce',
		'Slovensko',
		48.31666667,
		18.21666667,
		'',
		'Dolne%20obdokovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-obdokovce.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kaplna',
		'Slovensko',
		48.29305556,
		17.45611111,
		'Coat%20of%20Arms%20of%20Kaplna.svg',
		'Kaplna-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kaplna.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kvašov',
		'Slovensko',
		49.069444,
		18.226389,
		'',
		'Kvasov-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Lehota',
		'Slovensko',
		48.65194444,
		17.94861111,
		'',
		'Stara%20lehota-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zbrojníky',
		'Slovensko',
		48.116666666,
		18.7,
		'',
		'Zbrojniky-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vrbnica',
		'Slovensko',
		48.6772,
		21.8833,
		'',
		'Vrbnica-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Žikava',
		'Slovensko',
		48.444444,
		18.383333,
		'%C5%BDikava%20Zsikva%20Sycava.gif',
		'Zikava-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zikava.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hnilčík',
		'Slovensko',
		48.858333,
		20.575,
		'',
		'Hnilcik-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hnilcik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Marhaň',
		'Slovensko',
		49.166667,
		21.45,
		'',
		'Marhan-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Žaškov',
		'Slovensko',
		49.178611111,
		19.212222222,
		'',
		'Zaskov-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zaskov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rakovčík',
		'Slovensko',
		49.241389,
		21.580278,
		'Rakovcik%20erb.jpg',
		'Rakovcik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rakovcik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pozdišovce',
		'Slovensko',
		48.72861111,
		21.85416667,
		'Coat%20of%20arms%20of%20Pozdi%C5%A1ovce.png',
		'Pozdisovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pozdisovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jakubany',
		'Slovensko',
		49.24861111,
		20.69444444,
		'',
		'Jakubany-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jakubany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Skalica',
		'Slovensko',
		48.843611111,
		17.226388888,
		'Coat%20of%20Arms%20of%20Skalica.svg',
		'Skalica-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/skalica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bodružal',
		'Slovensko',
		49.36972222,
		21.70666667,
		'ERB%20BODRUZAL.jpg',
		'Bodruzal-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bodruzal.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Ves',
		'Slovensko',
		48.60833333,
		18.49166667,
		'',
		'Horna%20ves-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ruská Voľa nad Popradom',
		'Slovensko',
		49.2972,
		20.9375,
		'Erb%20ruska%20vola%20nad%20popradom.jpg',
		'Ruska%20vola%20nad%20popradom-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ruska-vola-nad-popradom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišská Trstená',
		'Slovensko',
		49.0875,
		21.3833,
		'',
		'Sarisska%20trstena-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jankovce',
		'Slovensko',
		49.057778,
		21.798056,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jankovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Kamenica',
		'Slovensko',
		48.760277777,
		21.479166666,
		'',
		'Nizna%20kamenica-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Baškovce',
		'Slovensko',
		48.785277777,
		22.206944444,
		'',
		'Baskovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/baskovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerský Jablonec',
		'Slovensko',
		48.1945,
		19.9762,
		'',
		'Gemersky%20jablonec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gemersky-jablonec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Selice',
		'Slovensko',
		48.09333333,
		17.96888889,
		'',
		'Selice-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hažlín',
		'Slovensko',
		49.3017,
		21.4186,
		'',
		'Hazlin-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hazlin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Košolná',
		'Slovensko',
		48.424722,
		17.463889,
		'',
		'Kosolna-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosolna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Stankovany',
		'Slovensko',
		49.14555556,
		19.17083333,
		'',
		'Stankovany-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stankovany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lokca',
		'Slovensko',
		49.366666666,
		19.410277777,
		'',
		'Lokca-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lokca.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Naháč',
		'Slovensko',
		48.533333,
		17.533333,
		'Nah%C3%A1%C4%8D%2016.jpg',
		'Nahac-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nahac.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Banka',
		'Slovensko',
		48.583055555,
		17.849722222,
		'',
		'Banka-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/banka.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Martovce',
		'Slovensko',
		47.856944,
		18.1275,
		'',
		'Martovce-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/martovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Poľany',
		'Slovensko',
		48.466667,
		21.983333,
		'',
		'Polany-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/polany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Palota',
		'Slovensko',
		49.269166666,
		21.9942,
		'',
		'Palota-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/palota.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Skároš',
		'Slovensko',
		48.58833333,
		21.375,
		'',
		'Skaros-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/skaros.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ďapalovce',
		'Slovensko',
		49.066667,
		21.749444,
		'',
		'Dapalovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dapalovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Oľšinkov',
		'Slovensko',
		49.1997,
		22.0393,
		'',
		'Olsinkov-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Skýcov',
		'Slovensko',
		48.50527778,
		18.4225,
		'',
		'Skycov-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Plavecký Mikuláš',
		'Slovensko',
		48.50972222,
		17.30472222,
		'',
		'Plavecky%20mikulas-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plavecky-mikulas.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Trstené',
		'Slovensko',
		49.1122,
		19.6191,
		'',
		'Trstene-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trstene.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Dubové',
		'Slovensko',
		48.492522222,
		17.608780555,
		'',
		'Dolne%20dubove-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-dubove.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Záhradné',
		'Slovensko',
		49.083333,
		21.266667,
		'',
		'Zahradne-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zahradne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Fričkovce',
		'Slovensko',
		49.184616666,
		21.243558333,
		'',
		'Frickovce-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/frickovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Svrčinovec',
		'Slovensko',
		49.481111111,
		18.793888888,
		'',
		'Svrcinovec-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svrcinovec.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Blesovce',
		'Slovensko',
		48.558055555,
		18.039166666,
		'',
		'Blesovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podhradík',
		'Slovensko',
		49.016666666,
		21.35,
		'',
		'Podhradik-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podhradik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rudina',
		'Slovensko',
		49.28722222,
		18.74361111,
		'',
		'Rudina-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rudina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lacková',
		'Slovensko',
		49.308333,
		20.594444,
		'',
		'Lackova-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Dvorníky',
		'Slovensko',
		48,
		17.65,
		'',
		'Velke%20dvorniky-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jurské',
		'Slovensko',
		49.2,
		20.525,
		'',
		'Jurske-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jurske.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Martin nad Žitavou',
		'Slovensko',
		48.39722222,
		18.35555556,
		'',
		'Martin%20nad%20zitavou-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/martin-nad-zitavou.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Čaj',
		'Slovensko',
		48.66666667,
		21.4,
		'',
		'Nizny%20caj-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Korňa',
		'Slovensko',
		49.41416667,
		18.55222222,
		'',
		'Korna-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/korna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Suchohrad',
		'Slovensko',
		48.40666667,
		16.85666667,
		'SVK%20Suchohrad%20COA.jpg',
		'Suchohrad-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/suchohrad.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pezinok',
		'Slovensko',
		48.291944444,
		17.266111111,
		'Coat%20of%20Arms%20of%20Pezinok.svg',
		'Pezinok-pezinok-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/pezinok.svg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Bodíky',
		'Slovensko',
		47.926388888,
		17.456666666,
		'',
		'Bodiky-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bodiky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Harmanec',
		'Slovensko',
		48.81111111,
		19.05138889,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sulín',
		'Slovensko',
		49.3625,
		20.75027778,
		'',
		'Sulin-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lesíček',
		'Slovensko',
		48.9175,
		21.383889,
		'',
		'Lesicek-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Holíč',
		'Slovensko',
		48.811944444,
		17.162777777,
		'Coat%20of%20Arms%20of%20Hol%C3%AD%C4%8D.svg',
		'Holic-skalica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/holic.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Chotár',
		'Slovensko',
		48.00027778,
		17.86722222,
		'',
		'Dolny%20chotar-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-chotar.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Choňkovce',
		'Slovensko',
		48.779166666,
		22.2425,
		'',
		'Chonkovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dunajská Streda',
		'Slovensko',
		47.996111111,
		17.614722222,
		'Coat%20of%20Arms%20of%20Dunajsk%C3%A1%20Streda.svg',
		'Dunajska%20streda-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/dunajska-streda.svg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Santovka',
		'Slovensko',
		48.158888888,
		18.761666666,
		'',
		'Santovka-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Ludince',
		'Slovensko',
		47.983333333,
		18.7,
		'',
		'Male%20ludince-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-ludince.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Bystrica',
		'Slovensko',
		49.3448,
		19.0071,
		'Coat%20of%20Arms%20of%20Nov%C3%A1%20Bystrica.svg',
		'Nova%20bystrica-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-bystrica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Pisaná',
		'Slovensko',
		49.385277777,
		21.601666666,
		'',
		'Nizna%20pisana-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Štál',
		'Slovensko',
		47.936388888,
		17.716944444,
		'',
		'Dolny%20stal-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-stal.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Okoličná na Ostrove',
		'Slovensko',
		47.80472222,
		17.92055556,
		'',
		'Okolicna%20na%20ostrove-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/okolicna-na-ostrove.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rybník',
		'Slovensko',
		48.548611111,
		20.124166666,
		'',
		'Rybnik-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rybnik.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Otrokovce',
		'Slovensko',
		48.466111111,
		17.913055555,
		'',
		'Dolne%20otrokovce-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jasenov',
		'Slovensko',
		48.796388888,
		22.168888888,
		'',
		'Jasenov-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jasenov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hubová',
		'Slovensko',
		49.1183,
		19.1886,
		'',
		'Hubova-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hubova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kosorín',
		'Slovensko',
		48.65,
		18.808333,
		'Kosorin.jpg',
		'Kosorin-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Neporadza',
		'Slovensko',
		48.3628,
		20.3889,
		'',
		'Neporadza-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Preseľany',
		'Slovensko',
		48.45,
		18.1,
		'',
		'Preselany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Demjata',
		'Slovensko',
		49.10611111,
		21.31444444,
		'',
		'Demjata-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Boca',
		'Slovensko',
		48.9486,
		19.7686,
		'',
		'Nizna%20boca-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-boca.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Horeš',
		'Slovensko',
		48.4,
		21.95,
		'',
		'Maly%20hores-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/maly-hores.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ladomirov',
		'Slovensko',
		48.927777777,
		22.297222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ladomirov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vlkyňa',
		'Slovensko',
		48.280833333,
		20.300555555,
		'',
		'Vlkyna-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vlkyna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šávoľ',
		'Slovensko',
		48.305,
		19.825,
		'',
		'Savol-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubotín',
		'Slovensko',
		49.26166667,
		20.87722222,
		'',
		'Spisska%20teplica-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bačkov',
		'Slovensko',
		48.739166666,
		21.621111111,
		'',
		'Backov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/backov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Trenčianska Teplá',
		'Slovensko',
		48.93333333,
		18.11666667,
		'',
		'Trencianska%20tepla-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trencianska-tepla.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Smolnícka Huta',
		'Slovensko',
		48.74611111,
		20.77416667,
		'',
		'Smolnicka%20huta-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/smolnicka-huta.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Batizovce',
		'Slovensko',
		49.075833333,
		20.181111111,
		'',
		'Teplicky-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/batizovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čenkovce',
		'Slovensko',
		48.1,
		17.433333333,
		'',
		'Cenkovce-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cenkovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Janíky',
		'Slovensko',
		48.140555555,
		17.395,
		'',
		'Janiky-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/janiky.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Nenince',
		'Slovensko',
		48.147222,
		19.261111,
		'',
		'Nenince-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nenince.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pozba',
		'Slovensko',
		48.113889,
		18.386111,
		'',
		'Pozba-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podvysoká',
		'Slovensko',
		49.415,
		18.67,
		'',
		'Podvysoka-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podvysoka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Cimenná',
		'Slovensko',
		48.72777778,
		18.14166667,
		'',
		'Cimenna-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Medzianky',
		'Slovensko',
		49.0375,
		21.470833,
		'',
		'Medzianky-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/medzianky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Badín',
		'Slovensko',
		48.66527778,
		19.12166667,
		'',
		'Badin-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Krupá',
		'Slovensko',
		48.51805556,
		17.53138889,
		'Horn%C3%A1%20Krup%C3%A1%20-%20Vitajte.jpg',
		'Horna%20krupa-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Turie',
		'Slovensko',
		49.14916667,
		18.75277778,
		'',
		'Turie-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lesenice',
		'Slovensko',
		48.105556,
		19.247222,
		'',
		'Lesenice-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Habura',
		'Slovensko',
		49.324444444,
		21.861666666,
		'',
		'Habura-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krpeľany',
		'Slovensko',
		49.122777777,
		19.082222222,
		'',
		'Krpelany-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Majerovce',
		'Slovensko',
		48.89,
		21.71388889,
		'Coat%20of%20arms%20of%20Majerovce.png',
		'Majerovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/majerovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dlžín',
		'Slovensko',
		48.809722,
		18.512778,
		'',
		'Dlzin-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rumanová',
		'Slovensko',
		48.330556,
		17.87,
		'',
		'Rumanova-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hraničné',
		'Slovensko',
		49.37555556,
		20.69944444,
		'',
		'Hranicne-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Andrejová',
		'Slovensko',
		49.333333333,
		21.331388888,
		'SVK%20Obec%20Andrejov%C3%A1%20COA.svg',
		'Andrejova-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/andrejova.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Klasov',
		'Slovensko',
		48.276667,
		18.258333,
		'',
		'Klasov-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Varín',
		'Slovensko',
		49.202222222,
		18.872222222,
		'Varin%20erb.jpg',
		'Varin-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nolčovo',
		'Slovensko',
		49.108333333,
		19.077777777,
		'',
		'Nolcovo-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jamník',
		'Slovensko',
		48.94333333,
		20.6625,
		'',
		'Jamnik-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Kubín',
		'Slovensko',
		49.211666666,
		19.299166666,
		'Coat%20of%20Arms%20of%20Doln%C3%BD%20Kub%C3%ADn.svg',
		'Dolny%20kubin-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/dolny-kubin.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bžany',
		'Slovensko',
		49.091666666,
		21.636666666,
		'',
		'Bzany-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rokycany',
		'Slovensko',
		48.961111111,
		21.141944444,
		'',
		'Rokycany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nitrianska Streda',
		'Slovensko',
		48.516666666,
		18.175,
		'',
		'Nitrianska%20streda-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mostová',
		'Slovensko',
		48.142222,
		17.676944,
		'',
		'Mostova-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sirk',
		'Slovensko',
		48.61888889,
		20.10055556,
		'',
		'Sirk-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ohrady',
		'Slovensko',
		47.983333333,
		17.7,
		'',
		'Ohrady-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ohrady.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rovňany',
		'Slovensko',
		48.449166666,
		19.741111111,
		'',
		'Rovnany-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Padáň',
		'Slovensko',
		47.931944444,
		17.666666666,
		'The%20emblem%20of%20Pad%C3%A1ny.JPG',
		'Padan-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/padan.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Hontianske Trsťany',
		'Slovensko',
		48.207777777,
		18.803888888,
		'',
		'Hontianske%20trstany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hontianske-trstany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vígľašská Huta-Kalinka',
		'Slovensko',
		48.49138889,
		19.27916667,
		'',
		'Viglasska%20huta-kalinka-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Osikov',
		'Slovensko',
		49.175,
		21.263889,
		'',
		'Osikov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/osikov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kunova Teplica',
		'Slovensko',
		48.61666667,
		20.38333333,
		'',
		'Kunova%20teplica-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Modra',
		'Slovensko',
		48.333055555,
		17.306944444,
		'Coat%20of%20Arms%20of%20Modra.svg',
		'',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/modra.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vyškovce',
		'Slovensko',
		49.2505,
		21.6705,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Martinová',
		'Slovensko',
		48.297222,
		20.172222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Madunice',
		'Slovensko',
		48.476666666,
		17.78,
		'',
		'Madunice-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Moča',
		'Slovensko',
		47.760278,
		18.409444,
		'',
		'Moca-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/moca.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Tajov',
		'Slovensko',
		48.74611111,
		19.07027778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tajov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nitrica',
		'Slovensko',
		48.70555556,
		18.45,
		'',
		'Nitrica-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nitrica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pažiť',
		'Slovensko',
		48.631666666,
		18.431944444,
		'',
		'Pazit-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pazit.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Dvorníky',
		'Slovensko',
		48.011111111,
		17.643055555,
		'',
		'Male%20dvorniky-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-dvorniky.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Štiavnica',
		'Slovensko',
		49.0525,
		19.35722222,
		'',
		'Liptovska%20stiavnica-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovska-stiavnica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Cigeľ',
		'Slovensko',
		48.71194444,
		18.64527778,
		'',
		'Cigel-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Seč',
		'Slovensko',
		48.175,
		18.563888888,
		'',
		'Dolna%20sec-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-sec.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Podkylava',
		'Slovensko',
		48.68138889,
		17.66583333,
		'',
		'Podkylava-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podkylava.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Píla',
		'Slovensko',
		48.5211,
		18.5937,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bzince pod Javorinou',
		'Slovensko',
		48.78861111,
		17.77361111,
		'',
		'Bzince%20pod%20javorinou-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bzince-pod-javorinou.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sielnica',
		'Slovensko',
		48.63194444,
		19.1125,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sielnica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Svätý Peter',
		'Slovensko',
		47.84333333,
		18.25888889,
		'',
		'Svaty%20peter-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svaty-peter.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Spišská Stará Ves',
		'Slovensko',
		49.383333333,
		20.366666666,
		'Coa%20Slovakia%20Town%20Spi%C5%A1sk%C3%A1%20Star%C3%A1%20Ves.svg',
		'Spisska%20stara%20ves-kezmarok-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/spisska-stara-ves.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Žipov',
		'Slovensko',
		48.985555555,
		21.587222222,
		'',
		'Vysny%20zipov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-zipov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jastrabie pri Michalovciach',
		'Slovensko',
		48.71388889,
		22.03,
		'',
		'Jastrabie%20pri%20michalovciach-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jastrabie-pri-michalovciach.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Uzovská Panica',
		'Slovensko',
		48.418333333,
		20.141388888,
		'',
		'Uzovska%20panica-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/uzovska-panica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čechy',
		'Slovensko',
		48.034444,
		18.372222,
		'',
		'Cechy-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cechy.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Matiaška',
		'Slovensko',
		49.061111,
		21.583333,
		'',
		'Matiaska-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/matiaska.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Medzilaborce',
		'Slovensko',
		49.271666666,
		21.904166666,
		'Coat%20of%20Arms%20of%20Medzilaborce.svg',
		'Medzilaborce-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/medzilaborce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Sirník',
		'Slovensko',
		48.516667,
		21.8,
		'',
		'Sirnik-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sirnik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľov Brod',
		'Slovensko',
		48.060277777,
		17.826388888,
		'',
		'Kralov%20brod-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kralov-brod.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Belina',
		'Slovensko',
		48.25,
		19.85,
		'',
		'Belina-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ruská',
		'Slovensko',
		48.528333,
		22.141111,
		'Coat%20of%20Arms%20of%20Rusk%C3%A1.svg',
		'Ruska-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ruska.svg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Harakovce',
		'Slovensko',
		48.997222,
		20.845278,
		'',
		'Harakovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Diaková',
		'Slovensko',
		49.0505586,
		18.9635275,
		'',
		'Diakova-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/diakova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Reca',
		'Slovensko',
		48.23194444,
		17.4475,
		'',
		'Reca-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/reca.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Svätuš',
		'Slovensko',
		48.683888888,
		22.139444444,
		'',
		'Svatus-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podhájska',
		'Slovensko',
		48.10555556,
		18.33611111,
		'',
		'Podhajska-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podhajska.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vechec',
		'Slovensko',
		48.8725,
		21.62444444,
		'Coat%20of%20arms%20of%20Vechec.png',
		'Vechec-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vechec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Žiar',
		'Slovensko',
		49.1306,
		19.6644,
		'',
		'Ziar-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ochtiná',
		'Slovensko',
		48.683333333,
		20.333333333,
		'',
		'Ochtina-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ochtina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jakovany',
		'Slovensko',
		49.153889,
		21.071111,
		'',
		'Jakovany-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Lieskov',
		'Slovensko',
		49.054444444,
		18.418055555,
		'',
		'Dolny%20lieskov-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Lom',
		'Slovensko',
		48.339444444,
		19.371111111,
		'Erb%20Ve%C4%BEk%C3%BD%20Lom.gif',
		'Velky%20lom-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Karná',
		'Slovensko',
		48.986111,
		21.805833,
		'Erb.svg',
		'Karna-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/karna.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Lesná',
		'Slovensko',
		49.14166667,
		20.31388889,
		'',
		'Stara%20lesna-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stara-lesna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovské Sliače',
		'Slovensko',
		49.061944444,
		19.389166666,
		'',
		'Liptovske%20sliace-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovske-sliace.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lomné',
		'Slovensko',
		49.106666666,
		21.637777777,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lomne.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Likavka',
		'Slovensko',
		49.090833333,
		19.310555555,
		'Coat%20of%20Arms%20of%20Likavka.svg',
		'Likavka-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/likavka.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Honce',
		'Slovensko',
		48.666667,
		20.405556,
		'',
		'Honce-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/honce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kysak',
		'Slovensko',
		48.853611111,
		21.221388888,
		'Erb%20kysak.gif',
		'Krive-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kysak.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nitra',
		'Slovensko',
		48.314722222,
		18.0875,
		'Coat%20of%20Arms%20of%20Nitra.svg',
		'Nitra-nitra-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/nitra.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Mošovce',
		'Slovensko',
		48.9095,
		18.8876,
		'Mosovce.jpg',
		'Mosovce-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ružomberok',
		'Slovensko',
		49.078611111,
		19.308333333,
		'Coat%20of%20Arms%20of%20Ru%C5%BEomberok.svg',
		'Ruzomberok-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/ruzomberok.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bardejov',
		'Slovensko',
		49.2926871,
		21.2756031,
		'Coat%20of%20Arms%20of%20Bardejov.svg',
		'Bardejov-bardejov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/bardejov.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sklené Teplice',
		'Slovensko',
		48.528,
		18.863,
		'',
		'Sklene%20teplice-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Detva',
		'Slovensko',
		48.5611631,
		19.4187783,
		'Coat%20of%20Arms%20of%20Detva.svg',
		'Detva-detva-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/detva.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Žilina',
		'Slovensko',
		49.216666666,
		18.733333333,
		'Coat%20of%20Arms%20of%20%C5%BDilina.svg',
		'Zilina-zilina-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/zilina.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Trnava',
		'Slovensko',
		48.37775,
		17.586211111,
		'Coat%20of%20Arms%20of%20Trnava.svg',
		'Trnava-trnava-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/trnava.svg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Poprad',
		'Slovensko',
		49.05,
		20.3,
		'Coat%20of%20Arms%20of%20Poprad.svg',
		'Poprad-poprad-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/poprad.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bytča',
		'Slovensko',
		49.222777777,
		18.558055555,
		'Coat%20of%20arms%20of%20Byt%C4%8Da.png',
		'Bytca-bytca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/bytca.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zvolen',
		'Slovensko',
		48.5782517,
		19.1247135,
		'Coat%20of%20Arms%20of%20Zvolen.svg',
		'Zvolen-zvolen-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/zvolen.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bratislava',
		'Slovensko',
		48.1516988,
		17.1093063,
		'Coat%20of%20Arms%20of%20Bratislava.svg',
		'Flag%20of%20Bratislava.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/bratislava.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Štúrovo',
		'Slovensko',
		47.799166666,
		18.718055555,
		'Coat%20of%20Arms%20of%20%C5%A0t%C3%BArovo.svg',
		'Sturovo-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/sturovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Košice',
		'Slovensko',
		48.716666666,
		21.25,
		'Coat%20of%20Arms%20of%20Ko%C5%A1ice.svg',
		'Flag%20of%20Ko%C5%A1ice.png',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/kosice.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Prešov',
		'Slovensko',
		49,
		21.233333333,
		'Coat%20of%20Arms%20of%20Pre%C5%A1ov.svg',
		'Presov-presov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/presov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Martin',
		'Slovensko',
		49.063611111,
		18.921388888,
		'Coat%20of%20Arms%20of%20Martin.svg',
		'Martin-martin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/martin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lipníky',
		'Slovensko',
		49.04722222,
		21.40777778,
		'',
		'Lipniky-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lipniky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Topoľčany',
		'Slovensko',
		48.55,
		18.183333333,
		'Coat%20of%20Arms%20of%20Topo%C4%BE%C4%8Dany.svg',
		'Topolcany-topolcany-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/topolcany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Jalšové',
		'Slovensko',
		48.5075,
		17.829722,
		'',
		'Jalsove-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jalsove.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pača',
		'Slovensko',
		48.683333,
		20.616667,
		'',
		'Paca-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/paca.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kláštor pod Znievom',
		'Slovensko',
		48.972222222,
		18.808333333,
		'',
		'Klastor%20pod%20znievom-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jablonov nad Turňou',
		'Slovensko',
		48.593055555,
		20.672777777,
		'',
		'Jablonov%20nad%20turnou-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jablonov-nad-turnou.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Krušovce',
		'Slovensko',
		48.59611111,
		18.21083333,
		'',
		'Krusovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabovčík',
		'Slovensko',
		49.281667,
		21.556944,
		'Hrabovcik%20erb1.jpg',
		'Hrabovcik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrabovcik.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Poproč',
		'Slovensko',
		48.5844,
		20.0337,
		'',
		'Poproc-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/poproc.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Partizánske',
		'Slovensko',
		48.633333333,
		18.366666666,
		'Coat%20of%20Arms%20of%20Partiz%C3%A1nske.svg',
		'Partizanske-partizanske-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/partizanske.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerské Teplice',
		'Slovensko',
		48.601111111,
		20.2725,
		'',
		'Gemerske%20teplice-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gemerske-teplice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Suchá nad Parnou',
		'Slovensko',
		48.40972222,
		17.48972222,
		'Sucha%20nad%20parnou%201073%202254.jpg',
		'Sucha%20nad%20parnou-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Petrovce',
		'Slovensko',
		48.70638889,
		22.32361111,
		'',
		'Petrovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšné Ružbachy',
		'Slovensko',
		49.303333333,
		20.566388888,
		'',
		'Vysne%20ruzbachy-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysne-ruzbachy.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Považany',
		'Slovensko',
		48.70833333,
		17.83888889,
		'',
		'Povazany-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Varhaňovce',
		'Slovensko',
		48.855556,
		21.361111,
		'',
		'Varhanovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/varhanovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Brehov',
		'Slovensko',
		48.4875,
		21.819444,
		'Brehov%20erb.gif',
		'Brehov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brehov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Bystrica',
		'Slovensko',
		49.347,
		18.9406,
		'',
		'Stara%20bystrica-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Snina',
		'Slovensko',
		48.988055555,
		22.156666666,
		'Coat%20of%20Arms%20of%20Snina.svg',
		'Snina-snina-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/snina.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Ves',
		'Slovensko',
		48.168611111,
		19.364722222,
		'',
		'Nova%20ves-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-ves.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pongrácovce',
		'Slovensko',
		49.019444,
		20.822222,
		'Pongracovcesymbol.gif',
		'Pongracovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pongracovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Toporec',
		'Slovensko',
		49.2646,
		20.4914,
		'Coat%20of%20Arms%20of%20Toporec.png',
		'Toporec-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/toporec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hronské Kosihy',
		'Slovensko',
		48.266666666,
		18.6,
		'502341%20Hronsk%C3%A9%20Kosihy%20e.png',
		'Hronske%20kosihy-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhá nad Oravou',
		'Slovensko',
		49.2663,
		19.4469,
		'',
		'Dlha%20nad%20oravou-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vlkas',
		'Slovensko',
		48.125,
		18.275,
		'',
		'Vlkas-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vlkas.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Chmeľová',
		'Slovensko',
		49.4,
		21.298056,
		'',
		'Chmelova-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kolonica',
		'Slovensko',
		48.956667,
		22.258333,
		'Kolonica%20erb.jpg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kolonica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Beluj',
		'Slovensko',
		48.353055555,
		18.89,
		'',
		'Beluj-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/beluj.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Uhrovec',
		'Slovensko',
		48.75,
		18.33333333,
		'',
		'Uhrovec-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Senica',
		'Slovensko',
		48.680555555,
		17.366666666,
		'Coat%20of%20Arms%20of%20Senica.svg',
		'Senica-senica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/senica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kútniky',
		'Slovensko',
		47.976666666,
		17.660833333,
		'',
		'Kutniky-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dubovany',
		'Slovensko',
		48.533333333,
		17.733333333,
		'Dubovany-piestany-flag.svg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Prenčov',
		'Slovensko',
		48.36111111,
		18.92333333,
		'Erb-Prencov.gif',
		'Prencov-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Báč',
		'Slovensko',
		48.003888888,
		17.376666666,
		'',
		'Bac-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bac.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Chmeľov',
		'Slovensko',
		49.07194444,
		21.43666667,
		'',
		'Chmelov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chmelov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Husák',
		'Slovensko',
		48.698611111,
		22.2875,
		'Hus%C3%A1k%2002.jpg',
		'Husak-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/husak.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rudno',
		'Slovensko',
		48.885,
		18.746944444,
		'',
		'Rudno-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rudno.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sihelné',
		'Slovensko',
		49.5061,
		19.4176,
		'',
		'Sihelne-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sihelne.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Horovce',
		'Slovensko',
		48.70638889,
		21.77138889,
		'',
		'Horovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horovce.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Chvojnica',
		'Slovensko',
		48.87916667,
		18.56111111,
		'',
		'Chvojnica-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malcov',
		'Slovensko',
		49.305,
		21.06166667,
		'',
		'Malcov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/malcov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dvorany nad Nitrou',
		'Slovensko',
		48.486111111,
		18.119722222,
		'',
		'Dvorany%20nad%20nitrou-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Dvorany',
		'Slovensko',
		48.5583,
		18.0722,
		'',
		'Velke%20dvorany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Topoľovka',
		'Slovensko',
		48.923611,
		21.8125,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Sielnica',
		'Slovensko',
		49.145,
		19.514444444,
		'',
		'Liptovska%20sielnica-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovska-sielnica.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Červeňany',
		'Slovensko',
		48.377778,
		19.388889,
		'',
		'Cervenany-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cervenany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Trhovište',
		'Slovensko',
		48.699444444,
		21.805277777,
		'',
		'Trhoviste-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trhoviste.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Obyce',
		'Slovensko',
		48.42777778,
		18.45277778,
		'',
		'Obyce-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/obyce.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Belá',
		'Slovensko',
		49.23972222,
		18.94277778,
		'Bela%20Zilina%20COA.JPG',
		'Bela-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bela.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vrbová nad Váhom',
		'Slovensko',
		47.8514,
		18.0517,
		'',
		'Vrbova%20nad%20vahom-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kremná',
		'Slovensko',
		49.356944,
		20.697222,
		'',
		'Kremna-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kremna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Egreš',
		'Slovensko',
		48.61416667,
		21.60888889,
		'Egre%C5%A1%20erb.gif',
		'Egres-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/egres.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mojtín',
		'Slovensko',
		48.98305556,
		18.40194444,
		'',
		'Mojtin-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Kručov',
		'Slovensko',
		48.9118,
		21.6536,
		'',
		'Nizny%20krucov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Trakany',
		'Slovensko',
		48.401111111,
		22.101388888,
		'',
		'Male%20trakany-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-trakany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ratkovská Lehota',
		'Slovensko',
		48.5626,
		20.0992,
		'',
		'Ratkovska%20lehota-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Timoradza',
		'Slovensko',
		48.8116,
		18.2366,
		'',
		'Timoradza-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rašice',
		'Slovensko',
		48.472222,
		20.238889,
		'',
		'Rasice-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rasice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krivosúd-Bodovka',
		'Slovensko',
		48.82222222,
		17.94138889,
		'',
		'Krivosud-bodovka-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krivosud-bodovka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pstriná',
		'Slovensko',
		49.309444444,
		21.747222222,
		'',
		'Pstrina-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pstrina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hlohovec',
		'Slovensko',
		48.431111111,
		17.803055555,
		'Coat%20of%20Arms%20of%20Hlohovec.svg',
		'Hlohovec-hlohovec-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/hlohovec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ardanovce',
		'Slovensko',
		48.536666666,
		17.905,
		'',
		'Ardanovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ardanovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Senec',
		'Slovensko',
		48.218888888,
		17.399722222,
		'Coat%20of%20Arms%20of%20Senec.svg',
		'Senec-senec-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/senec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horný Hričov',
		'Slovensko',
		49.25,
		18.66666667,
		'',
		'Horny%20hricov-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horny-hricov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Habovka',
		'Slovensko',
		49.28,
		19.60638889,
		'',
		'Habovka-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/habovka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tomášov',
		'Slovensko',
		48.14222222,
		17.33666667,
		'',
		'Tomasov-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tomasov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vrádište',
		'Slovensko',
		48.825,
		17.191667,
		'',
		'Vradiste-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kružlová',
		'Slovensko',
		49.363889,
		21.583333,
		'',
		'Kruzlova-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kruzlova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krupina',
		'Slovensko',
		48.35,
		19.066944444,
		'Coat%20of%20arms%20of%20Krupina.png',
		'Krupina-krupina-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/krupina.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Breziny',
		'Slovensko',
		48.51098611,
		19.08443611,
		'',
		'Breziny-zvolen-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/breziny.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dunajov',
		'Slovensko',
		49.36055556,
		18.82166667,
		'Dunajov%20arm.jpg',
		'Dunajov-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dunajov.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Sačurov',
		'Slovensko',
		48.821666666,
		21.694722222,
		'Coat%20of%20arms%20of%20Sa%C4%8Durov.png',
		'Sacurov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sacurov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Šalgočka',
		'Slovensko',
		48.333333,
		17.816667,
		'',
		'Salgocka-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Štrkovec',
		'Slovensko',
		48.361111,
		20.323611,
		'',
		'Strkovec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/strkovec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Jasenová',
		'Slovensko',
		49.175833333,
		19.295,
		'',
		'Jasenova-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kremnica',
		'Slovensko',
		48.704444444,
		18.918333333,
		'Coa%20Slovakia%20Town%20K%C3%B6rm%C3%B6cb%C3%A1nya.svg',
		'Kremnica-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/kremnica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Korejovce',
		'Slovensko',
		49.378333333,
		21.643055555,
		'',
		'Korejovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/korejovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krásna Lúka',
		'Slovensko',
		49.1935,
		20.8246,
		'',
		'Krasna%20luka-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rybany',
		'Slovensko',
		48.66666667,
		18.25833333,
		'',
		'Rybany-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Otročok',
		'Slovensko',
		48.45,
		20.275,
		'',
		'Otrocok-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/otrocok.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Braväcovo',
		'Slovensko',
		48.84027778,
		19.74861111,
		'',
		'Bravacovo-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bobrovec',
		'Slovensko',
		49.11777778,
		19.61111111,
		'',
		'Bobrovec-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bobrovec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lipová',
		'Slovensko',
		48.10916667,
		18.18166667,
		'',
		'Lipova-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lipova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Trnovo',
		'Slovensko',
		49.015019444,
		18.860363888,
		'',
		'Trnovo-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Michalková',
		'Slovensko',
		48.508333,
		19.141667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Budikovany',
		'Slovensko',
		48.485,
		20.091388888,
		'',
		'Budikovany-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ondrašovce',
		'Slovensko',
		48.988888888,
		21.079166666,
		'',
		'Ondrasovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pucov',
		'Slovensko',
		49.217777777,
		19.382222222,
		'',
		'Pucov-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stropkov',
		'Slovensko',
		49.205,
		21.651388888,
		'Coat%20of%20Arms%20of%20Stropkov.svg',
		'Stropkov-stropkov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/stropkov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Grob',
		'Slovensko',
		48.25305556,
		17.49444444,
		'',
		'Velky%20grob-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-grob.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tomášovce',
		'Slovensko',
		48.37222222,
		19.61944444,
		'Coat%20of%20arms%20of%20Tom%C3%A1%C5%A1ovce%2C%20Lu%C4%8Denec%20District.svg',
		'Tomasovce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tomasovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Markovce',
		'Slovensko',
		48.591667,
		21.847222,
		'',
		'Markovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/markovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tušická Nová Ves',
		'Slovensko',
		48.717777777,
		21.751666666,
		'',
		'Tusicka%20nova%20ves-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tusicka-nova-ves.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Porúbka',
		'Slovensko',
		48.729722222,
		22.259722222,
		'',
		'Porubka-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dvorianky',
		'Slovensko',
		48.732333,
		21.710667,
		'Dvorianky%20erb.png',
		'Dvorianky-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dvorianky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sucháň',
		'Slovensko',
		48.313055555,
		19.222222222,
		'',
		'Suchan-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Oravce',
		'Slovensko',
		48.683333,
		19.263889,
		'',
		'Oravce-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šamudovce',
		'Slovensko',
		48.707222222,
		21.885833333,
		'',
		'Samudovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/samudovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kobyly',
		'Slovensko',
		49.213611111,
		21.296666666,
		'',
		'Kobyly-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kobyly.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Uloža',
		'Slovensko',
		49.044419444,
		20.644811111,
		'',
		'Uloza-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/uloza.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sedliská',
		'Slovensko',
		48.907777777,
		21.731666666,
		'Coat%20of%20arms%20of%20Sedlisk%C3%A1.png',
		'Sedliska-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sedliska.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lipovce',
		'Slovensko',
		49.055556,
		20.952778,
		'',
		'Lipovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lipovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dravce',
		'Slovensko',
		49.019379166,
		20.4858975,
		'',
		'Dravce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dravce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lažany',
		'Slovensko',
		49.0375,
		21.097222,
		'',
		'Lazany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrušov',
		'Slovensko',
		48.5833,
		20.6333,
		'',
		'Hrusov-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrusov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kamenná Poruba',
		'Slovensko',
		48.846944444,
		21.651388888,
		'',
		'Kamenna%20poruba-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Viničky',
		'Slovensko',
		48.4,
		21.75,
		'',
		'Vinicky-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vinicky.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Župčany',
		'Slovensko',
		49.0125,
		21.15694444,
		'',
		'Zupcany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zupcany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Malčice',
		'Slovensko',
		48.575,
		21.85,
		'',
		'Malcice-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kysta',
		'Slovensko',
		48.513889,
		21.720278,
		'',
		'Kysta-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kysta.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ižkovce',
		'Slovensko',
		48.556111,
		21.953056,
		'',
		'Izkovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/izkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Horeš',
		'Slovensko',
		48.3833,
		21.9056,
		'',
		'Velky%20hores-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mýto pod Ďumbierom',
		'Slovensko',
		48.85416667,
		19.63333333,
		'Erb%20myta%20pod%20dumbierom.jpg',
		'Myto%20pod%20dumbierom-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/myto-pod-dumbierom.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lubeník',
		'Slovensko',
		48.65416667,
		20.19583333,
		'',
		'Lubenik-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lubenik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kašov',
		'Slovensko',
		48.490556,
		21.742222,
		'',
		'Kasov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kasov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Košická Polianka',
		'Slovensko',
		48.6925,
		21.3458,
		'',
		'Kosicka%20polianka-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosicka-polianka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kecerovce',
		'Slovensko',
		48.82555556,
		21.41444444,
		'',
		'Kecerovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kecerovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Plechotice',
		'Slovensko',
		48.625,
		21.633333,
		'',
		'Plechotice-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Milpoš',
		'Slovensko',
		49.1808,
		21.0037,
		'Milpo%C5%A1%20Coat%20of%20Arms.png',
		'Milpos-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Maťovské Vojkovce',
		'Slovensko',
		48.5669,
		22.1414,
		'',
		'Matovske%20vojkovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/matovske-vojkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabovec',
		'Slovensko',
		49.272222222,
		21.379722222,
		'',
		'Hrabovec-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ipeľské Predmostie',
		'Slovensko',
		48.06333333,
		19.05833333,
		'',
		'Ipelske%20predmostie-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ipelske-predmostie.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dobrá',
		'Slovensko',
		48.412222,
		22.027778,
		'Dobra%20erb.png',
		'Dobra-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ptrukša',
		'Slovensko',
		48.486111,
		22.141667,
		'',
		'Ptruksa-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Raškovce',
		'Slovensko',
		48.579166666,
		21.916666666,
		'',
		'Male%20raskovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-raskovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Podhorany',
		'Slovensko',
		49.0806,
		21.3569,
		'',
		'Podhorany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Petrovce nad Laborcom',
		'Slovensko',
		48.8,
		21.88333333,
		'Erb%20Petrovce%20NL.jpg',
		'Petrovce%20nad%20laborcom-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/petrovce-nad-laborcom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Raškovce',
		'Slovensko',
		48.556111111,
		21.911111111,
		'',
		'Velke%20raskovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krížovany',
		'Slovensko',
		48.983333,
		21.05,
		'',
		'Krizovany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Poľanovce',
		'Slovensko',
		49.025,
		20.841667,
		'',
		'Polanovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krásnovce',
		'Slovensko',
		48.722222,
		21.883333,
		'',
		'Krasnovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Koškovce',
		'Slovensko',
		49.047777777,
		21.955,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/koskovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Iňačovce',
		'Slovensko',
		48.697222,
		22.030556,
		'',
		'Inacovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/inacovce.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Ozorovce',
		'Slovensko',
		48.68333333,
		21.61666667,
		'',
		'Male%20ozorovce-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-ozorovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Muránska Dlhá Lúka',
		'Slovensko',
		48.71666667,
		20.08055556,
		'',
		'Muranska%20dlha%20luka-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kožuchov',
		'Slovensko',
		48.565556,
		21.725,
		'',
		'Kozuchov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Harichovce',
		'Slovensko',
		48.96666667,
		20.58333333,
		'',
		'Harichovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Blahovo',
		'Slovensko',
		48.01,
		17.576388888,
		'',
		'Velke%20blahovo-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-blahovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Valaliky',
		'Slovensko',
		48.6425,
		21.29166667,
		'',
		'Valaliky-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Teplý Vrch',
		'Slovensko',
		48.47027778,
		20.10111111,
		'',
		'Teply%20vrch-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Štefanovce',
		'Slovensko',
		49.0394,
		20.9747,
		'',
		'Stefanovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stefanovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ňagov',
		'Slovensko',
		49.2535,
		21.9371,
		'',
		'Nagov-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nagov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sečovská Polianka',
		'Slovensko',
		48.78333333,
		21.68194444,
		'Coat%20of%20arms%20of%20Se%C4%8Dovsk%C3%A1%20Polianka.png',
		'Secovska%20polianka-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/secovska-polianka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Lúka',
		'Slovensko',
		48.62972222,
		19.16805556,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velka-luka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hrhov',
		'Slovensko',
		48.605556,
		20.75,
		'',
		'Hrhov-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrhov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mníšek nad Hnilcom',
		'Slovensko',
		48.804166666,
		20.804722222,
		'Mn%C3%AD%C5%A1ek%20nad%20Hnilcom%20znak.jpg',
		'Mnisek%20nad%20hnilcom-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slavkovce',
		'Slovensko',
		48.6037,
		21.9219,
		'',
		'Slavkovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slavkovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jovsa',
		'Slovensko',
		48.819167,
		22.095833,
		'',
		'Jovsa-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jovsa.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rapovce',
		'Slovensko',
		48.27222222,
		19.68194444,
		'Erb%20Rapovce.gif',
		'Rapovce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rapovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Utekáč',
		'Slovensko',
		48.60277778,
		19.80472222,
		'',
		'Utekac-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Ida',
		'Slovensko',
		48.67472222,
		21.17027778,
		'',
		'Mala%20ida-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trnkov',
		'Slovensko',
		49.033333,
		21.3575,
		'',
		'Trnkov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trnkov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Ves nad Ipľom',
		'Slovensko',
		48.079722222,
		19.085,
		'',
		'Velka%20ves%20nad%20iplom-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velka-ves-nad-iplom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pliešovce',
		'Slovensko',
		48.42222222,
		19.15277778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Kamenec',
		'Slovensko',
		48.35,
		21.8,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/maly-kamenec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Petrikovce',
		'Slovensko',
		48.547222,
		21.858333,
		'',
		'Petrikovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chminianska Nová Ves',
		'Slovensko',
		49.00277778,
		21.08194444,
		'',
		'Chminianska%20nova%20ves-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chminianska-nova-ves.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Čalomija',
		'Slovensko',
		48.0692,
		19.2019,
		'',
		'Velka%20calomija-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Strážne',
		'Slovensko',
		48.366667,
		21.866667,
		'',
		'Strazne-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/strazne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Palín',
		'Slovensko',
		48.658333,
		21.991667,
		'',
		'Palin-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/palin.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Soľ',
		'Slovensko',
		48.92638889,
		21.59861111,
		'',
		'Sol-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kurimany',
		'Slovensko',
		48.998611,
		20.540556,
		'Erb%20Kurimany.png',
		'Kurimany-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kurimany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Stanča',
		'Slovensko',
		48.5683,
		21.6508,
		'',
		'Stanca-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stanca.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Opátka',
		'Slovensko',
		48.787222222,
		21.058888888,
		'',
		'Opatka-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Drienovec',
		'Slovensko',
		48.61111111,
		20.94722222,
		'',
		'Drienovec-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drienovec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vojčice',
		'Slovensko',
		48.67777778,
		21.71527778,
		'',
		'Vojcice-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vojcice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kožany',
		'Slovensko',
		49.216667,
		21.4875,
		'',
		'Kozany-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zalužice',
		'Slovensko',
		48.761111,
		21.991667,
		'Coat%20of%20arms%20of%20Zalu%C5%BEice.svg',
		'Zaluzice-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zaluzice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Šašová',
		'Slovensko',
		49.256389,
		21.45,
		'',
		'Sasova-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sasova.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Oreské',
		'Slovensko',
		48.85833333,
		21.90416667,
		'Erb%20Oreske.png',
		'Oreske-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oreske.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lehota nad Rimavicou',
		'Slovensko',
		48.51416667,
		19.90666667,
		'',
		'Lehota%20nad%20rimavicou-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trnava pri Laborci',
		'Slovensko',
		48.8183,
		21.9322,
		'',
		'Trnava%20pri%20laborci-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Proč',
		'Slovensko',
		49.094444,
		21.391667,
		'',
		'Proc-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šajdíkove Humence',
		'Slovensko',
		48.65,
		17.2667,
		'',
		'Sajdikove%20humence-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Žehňa',
		'Slovensko',
		48.91666667,
		21.34083333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zehna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Olejníkov',
		'Slovensko',
		49.183333,
		21.066667,
		'',
		'Olejnikov-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ruská Voľa',
		'Slovensko',
		49.09583333,
		21.59027778,
		'',
		'Ruska%20vola-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ruska-vola.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lastomír',
		'Slovensko',
		48.705556,
		21.925,
		'',
		'Lastomir-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lastomir.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Potoky',
		'Slovensko',
		49.258888888,
		21.625833333,
		'',
		'Potoky-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hnilec',
		'Slovensko',
		48.843611111,
		20.502222222,
		'Coa%20Slovakia%20Town%20Nyilas.svg',
		'Hnilec-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hnilec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Balog nad Ipľom',
		'Slovensko',
		48.07694444,
		19.12972222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/balog-nad-iplom.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kaluža',
		'Slovensko',
		48.806944,
		22,
		'',
		'Kaluza-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kaluza.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Môlča',
		'Slovensko',
		48.716667,
		19.225,
		'',
		'Molca-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/molca.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bohúňovo',
		'Slovensko',
		48.513888888,
		20.383333333,
		'Coa%20Slovakia%20Town%20Lekenye.svg',
		'Bohunovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bohunovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kriváň',
		'Slovensko',
		48.530277777,
		19.445,
		'',
		'Krivan-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krivan.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Beloveža',
		'Slovensko',
		49.295277777,
		21.370833333,
		'Coat%20of%20Arms%20of%20Belove%C5%BEa.svg',
		'Beloveza-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/beloveza.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Trstená',
		'Slovensko',
		49.366666666,
		19.616666666,
		'Coat%20of%20Arms%20of%20Trsten%C3%A1.svg',
		'Trstena-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/trstena.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Báb',
		'Slovensko',
		48.31138889,
		17.87027778,
		'',
		'Bab-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Šariš',
		'Slovensko',
		49.038333333,
		21.191666666,
		'Coat%20of%20arms%20of%20Ve%C4%BEk%C3%BD%20%C5%A0ari%C5%A1.png',
		'Velky%20saris-presov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Černochov',
		'Slovensko',
		48.4394,
		21.7334,
		'',
		'Cernochov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cernochov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Budkovce',
		'Slovensko',
		48.6343517,
		21.9274867,
		'Coat%20of%20Arms%20of%20Budkovce.svg',
		'Budkovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/budkovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lipany',
		'Slovensko',
		49.152777777,
		20.961944444,
		'Coat%20of%20Arms%20of%20Lipany.svg',
		'Lipany-sabinov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/lipany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Chlebnice',
		'Slovensko',
		49.2297,
		19.4643,
		'',
		'Chlebnice-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Strážske',
		'Slovensko',
		48.866666666,
		21.816666666,
		'Coat%20of%20Arms%20of%20Str%C3%A1%C5%BEske.svg',
		'Strazske-michalovce-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/strazske.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Brunovce',
		'Slovensko',
		48.6725,
		17.855555555,
		'',
		'Brunovce-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Poruba',
		'Slovensko',
		48.9131,
		18.2973,
		'B%C3%A9rces%20c%C3%ADmere.jpg',
		'Dolna%20poruba-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-poruba.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čamovce',
		'Slovensko',
		48.249444444,
		19.886666666,
		'',
		'Camovce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Biely Kostol',
		'Slovensko',
		48.36805556,
		17.53055556,
		'',
		'Biely%20kostol-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/biely-kostol.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Krompachy',
		'Slovensko',
		48.916666666,
		20.874444444,
		'Coat%20of%20arms%20of%20Krompachy.png',
		'Krompachy-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/krompachy.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bzovík',
		'Slovensko',
		48.32222222,
		19.09166667,
		'',
		'Bzovik-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čajkov',
		'Slovensko',
		48.283333333,
		18.6,
		'ErbCajkov.jpg',
		'Cajkov-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cajkov.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Gelnica',
		'Slovensko',
		48.855,
		20.939722222,
		'Coat%20of%20Arms%20of%20Gelnica.svg',
		'Gelnica-gelnica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/gelnica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Cerovo',
		'Slovensko',
		48.255,
		19.15694444,
		'',
		'Cerovo-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bušovce',
		'Slovensko',
		49.218888888,
		20.483888888,
		'',
		'Busovce-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/busovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čereňany',
		'Slovensko',
		48.64166667,
		18.485,
		'Cerenany%20%281%29.jpg',
		'Cerenany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cerenany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bánov',
		'Slovensko',
		48.048888888,
		18.192222222,
		'',
		'Banov-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/banov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ňárad',
		'Slovensko',
		47.836666666,
		17.61,
		'',
		'Narad-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/narad.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Budince',
		'Slovensko',
		48.544166666,
		22.122222222,
		'',
		'Budince-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sečovce',
		'Slovensko',
		48.7,
		21.65,
		'Secovce%20Coat%20of%20Arms.svg',
		'Secovce-trebisov-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/secovce.svg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Moldava nad Bodvou',
		'Slovensko',
		48.615555555,
		20.999166666,
		'Coat%20of%20arms%20of%20Moldava%20nad%20Bodvou.png',
		'Moldava%20nad%20bodvou-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bottovo',
		'Slovensko',
		48.313055555,
		20.15,
		'',
		'Bottovo-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bottovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hosťovce',
		'Slovensko',
		48.571111111,
		20.855,
		'Coat%20of%20Arms%20of%20Hos%C5%A5ovce.svg',
		'Hostovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Cigeľka',
		'Slovensko',
		49.407777777,
		21.147777777,
		'',
		'Cigelka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bukovce',
		'Slovensko',
		49.266,
		21.711,
		'Coat%20of%20arms%20of%20Bukovce.png',
		'Bukovce-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bukovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bátorová',
		'Slovensko',
		48.134166666,
		19.271666666,
		'',
		'Batorova-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/batorova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čerín',
		'Slovensko',
		48.6596,
		19.2461,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cerin.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jelšava',
		'Slovensko',
		48.626388888,
		20.241388888,
		'Coat%20of%20arms%20of%20Jel%C5%A1ava.png',
		'Jelsava-revuca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hurbanovo',
		'Slovensko',
		47.8726639,
		18.1915894,
		'Coat%20of%20Arms%20of%20Hurbanovo.svg',
		'Hurbanovo-komarno-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/hurbanovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Buzitka',
		'Slovensko',
		48.307777777,
		19.801111111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/buzitka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jalšovík',
		'Slovensko',
		48.3109883,
		19.1024431,
		'',
		'Jalsovik-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'České Brezovo',
		'Slovensko',
		48.4824,
		19.8051,
		'',
		'Ceske%20brezovo-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bušince',
		'Slovensko',
		48.166667,
		19.5,
		'',
		'Busince-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/busince.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Handlová',
		'Slovensko',
		48.727222222,
		18.761944444,
		'Coat%20of%20Arms%20of%20Handlov%C3%A1.svg',
		'Handlova-prievidza-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/handlova.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Buclovany',
		'Slovensko',
		49.155555555,
		21.366111111,
		'',
		'Buclovany-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/buclovany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Borša',
		'Slovensko',
		48.39574694,
		21.70754306,
		'',
		'Borsa-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/borsa.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kolibabovce',
		'Slovensko',
		48.719722222,
		22.257777777,
		'',
		'Kolibabovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kazimír',
		'Slovensko',
		48.52638889,
		21.58416667,
		'',
		'Kazimir-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kazimir.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bačkovík',
		'Slovensko',
		48.783333333,
		21.432222222,
		'',
		'Backovik-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/backovik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krajná Bystrá',
		'Slovensko',
		49.385,
		21.6775,
		'Krajna%20Bystra%20erb1.jpg',
		'Krajna%20bystra-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krajna-bystra.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Mierovo',
		'Slovensko',
		48.07,
		17.386666666,
		'',
		'Mierovo-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mierovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čimhová',
		'Slovensko',
		49.366667,
		19.683333,
		'',
		'Cimhova-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jedlinka',
		'Slovensko',
		49.399166666,
		21.369722222,
		'Jedlinka-erb.jpg',
		'Jedlinka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Belža',
		'Slovensko',
		48.579444444,
		21.272777777,
		'',
		'Belza-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čerenčany',
		'Slovensko',
		48.409722222,
		19.985833333,
		'',
		'Cerencany-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Revúca',
		'Slovensko',
		48.683333333,
		20.116666666,
		'Coat%20of%20Arms%20of%20Revuca.png',
		'Revuca-revuca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/revuca.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Gbely',
		'Slovensko',
		48.7175,
		17.115,
		'Coat%20of%20arms%20of%20Gbely.png',
		'Gbely-skalica-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/gbely.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Trstená na Ostrove',
		'Slovensko',
		47.916666666,
		17.5,
		'',
		'Trstena%20na%20ostrove-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bošáca',
		'Slovensko',
		48.82777778,
		17.83888889,
		'',
		'Bosaca-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bosaca.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Borský Svätý Jur',
		'Slovensko',
		48.61333333,
		17.04583333,
		'',
		'Borsky%20svaty%20jur-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čelovce',
		'Slovensko',
		49.0789,
		21.4032,
		'',
		'Celovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/celovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čičava',
		'Slovensko',
		48.9237,
		21.6654,
		'',
		'Cicava-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cicava.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dubnička',
		'Slovensko',
		48.769166666,
		18.305277777,
		'',
		'Dubnicka-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čoltovo',
		'Slovensko',
		48.5,
		20.383333333,
		'',
		'Coltovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/coltovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hriňová',
		'Slovensko',
		48.573333333,
		19.522777777,
		'Coat%20of%20Arms%20of%20Hri%C5%88ov%C3%A1.svg',
		'Hrinova-detva-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/hrinova.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Budimír',
		'Slovensko',
		48.797222222,
		21.305,
		'',
		'Budimir-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/budimir.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čelkova Lehota',
		'Slovensko',
		49.0169,
		18.5242,
		'',
		'Celkova%20lehota-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/celkova-lehota.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dvorec',
		'Slovensko',
		48.707222,
		18.221111,
		'542873%20Dvorec%20e.png',
		'Dvorec-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dvorec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bíňa',
		'Slovensko',
		47.92222222,
		18.64166667,
		'',
		'Bina-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čierna Lehota',
		'Slovensko',
		48.8669,
		18.3339,
		'',
		'Cierna%20lehota-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podolínec',
		'Slovensko',
		49.257222222,
		20.530833333,
		'Coat%20of%20Arms%20of%20Podol%C3%ADnec.svg',
		'Podolinec-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/podolinec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Duplín',
		'Slovensko',
		49.235,
		21.626388888,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/duplin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Černík',
		'Slovensko',
		48.156944,
		18.221944,
		'',
		'Cernik-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cernik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bátka',
		'Slovensko',
		48.380277777,
		20.167222222,
		'',
		'Batka-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/batka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pohronský Bukovec',
		'Slovensko',
		48.835833333,
		19.377222222,
		'',
		'Pohronsky%20bukovec-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pohronsky-bukovec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Brestovany',
		'Slovensko',
		48.381388888,
		17.684444444,
		'Brestovany%20erb.jpg',
		'Brestovany-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brestovany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhé nad Cirochou',
		'Slovensko',
		48.96027778,
		22.06194444,
		'Coat%20of%20arms%20of%20Dlh%C3%A9%20nad%20Cirochou.png',
		'Dlhe%20nad%20cirochou-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dlhe-nad-cirochou.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bara',
		'Slovensko',
		48.42027778,
		21.72694444,
		'',
		'Bara-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bara.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dubová',
		'Slovensko',
		49.3633,
		21.4325,
		'Dubova1.JPG',
		'Dubova-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubova.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čeľadice',
		'Slovensko',
		48.333333,
		18.25,
		'',
		'Celadice-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Budiná',
		'Slovensko',
		48.456388888,
		19.478333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/budina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bunkovce',
		'Slovensko',
		48.723055555,
		22.118888888,
		'Coat%20of%20arms%20Bunkovce.svg',
		'Bunkovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bunkovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Svit',
		'Slovensko',
		49.058288888,
		20.202469444,
		'Coat%20of%20Arms%20of%20Svit.svg',
		'Svit-poprad-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/svit.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Šípkov',
		'Slovensko',
		48.852222222,
		18.295555555,
		'',
		'Sipkov-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vrbové',
		'Slovensko',
		48.620833333,
		17.7225,
		'Coat%20of%20arms%20of%20Vrbov%C3%A9.png',
		'Vrbove-piestany-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/vrbove.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bidovce',
		'Slovensko',
		48.73611111,
		21.43833333,
		'Coat%20of%20arms%20of%20Bidovce.png',
		'Bidovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bijacovce',
		'Slovensko',
		49.0225,
		20.79666667,
		'',
		'Bijacovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bijacovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Prakovce',
		'Slovensko',
		48.81666667,
		20.9,
		'',
		'Prakovce-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sokolce',
		'Slovensko',
		47.853056,
		17.827222,
		'',
		'Sokolce-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Herľany',
		'Slovensko',
		48.78333333,
		21.48333333,
		'',
		'Herlany-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Kremnička',
		'Slovensko',
		48.6018,
		18.8885,
		'',
		'Stara%20kremnicka-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Giraltovce',
		'Slovensko',
		49.111666666,
		21.516666666,
		'Coat%20of%20arms%20of%20Giraltovce.png',
		'Giraltovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Somotor',
		'Slovensko',
		48.40277778,
		21.80861111,
		'',
		'Somotor-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrčeľ',
		'Slovensko',
		48.5225,
		21.688056,
		'',
		'Hrcel-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrcel.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Kamenica',
		'Slovensko',
		48.7803,
		21.4853,
		'',
		'Vysna%20kamenica-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trenčianske Jastrabie',
		'Slovensko',
		48.8011,
		18.1117,
		'',
		'Trencianske%20jastrabie-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Laskár',
		'Slovensko',
		48.955555555,
		18.877777777,
		'',
		'Laskar-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lukačovce',
		'Slovensko',
		49.030556,
		21.783333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lukacovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Alekšince',
		'Slovensko',
		48.366388888,
		17.947222222,
		'',
		'Aleksince-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Klenovec',
		'Slovensko',
		48.596761111,
		19.891044444,
		'',
		'Klenovec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klenovec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krásny Brod',
		'Slovensko',
		49.23972222,
		21.89833333,
		'',
		'Krasny%20brod-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krasny-brod.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Seľany',
		'Slovensko',
		48.158333,
		19.191667,
		'',
		'Selany-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Plavecký Peter',
		'Slovensko',
		48.535833333,
		17.325555555,
		'',
		'Plavecky%20peter-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plavecky-peter.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kochanovce',
		'Slovensko',
		49.19027778,
		21.38888889,
		'',
		'Kochanovce-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kochanovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Silická Brezová',
		'Slovensko',
		48.53333333,
		20.48333333,
		'Silicka%20brezova%20Erb.jpg',
		'Silicka%20brezova-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/silicka-brezova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ihľany',
		'Slovensko',
		49.183333333,
		20.5375,
		'',
		'Ihlany-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ihlany.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Mestisko',
		'Slovensko',
		49.261111,
		21.580556,
		'',
		'Mestisko-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mestisko.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Petrová',
		'Slovensko',
		49.388,
		21.1181,
		'',
		'Petrova-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/petrova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Benice',
		'Slovensko',
		48.9953,
		18.8711,
		'',
		'Benice-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rozložná',
		'Slovensko',
		48.617778,
		20.35,
		'',
		'Kolinany-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brutovce',
		'Slovensko',
		49.087222222,
		20.776388888,
		'',
		'Brutovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brutovce.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Koplotovce',
		'Slovensko',
		48.474444,
		17.808333,
		'',
		'Koplotovce-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kalná nad Hronom',
		'Slovensko',
		48.205833333,
		18.529166666,
		'',
		'Kalna%20nad%20hronom-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalna-nad-hronom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Laškovce',
		'Slovensko',
		48.7,
		21.85,
		'',
		'Laskovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/laskovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rožkovany',
		'Slovensko',
		49.1375,
		20.991667,
		'',
		'Rozkovany-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Plavé Vozokany',
		'Slovensko',
		48.06666667,
		18.48333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plave-vozokany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Trebatice',
		'Slovensko',
		48.59666667,
		17.75277778,
		'',
		'Trebatice-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trebatice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Oravská Polhora',
		'Slovensko',
		49.5217,
		19.4461,
		'Coat%20of%20Arms%20of%20Oravsk%C3%A1%20Polhora.svg',
		'Oravska%20polhora-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oravska-polhora.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jatov',
		'Slovensko',
		48.132777777,
		18.028055555,
		'',
		'Jatov-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pečeňany',
		'Slovensko',
		48.6741,
		18.2273,
		'Coa%20Slovakia%20Town%20B%C3%A1npecseny%C3%A9d.svg',
		'Pecenany-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pecenany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Machulince',
		'Slovensko',
		48.416667,
		18.433333,
		'',
		'Machulince-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tešedíkovo',
		'Slovensko',
		48.106163888,
		17.863097222,
		'',
		'Tesedikovo-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tesedikovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Spišské Podhradie',
		'Slovensko',
		48.99888889,
		20.75305556,
		'Coat%20of%20arms%20of%20Spi%C5%A1sk%C3%A9%20Podhradie.png',
		'Spisske%20podhradie-levoca-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stráža',
		'Slovensko',
		49.225,
		18.908333,
		'',
		'Straza-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/straza.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šindliar',
		'Slovensko',
		49.038889,
		20.941667,
		'',
		'Sindliar-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sindliar.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Krišovská Liesková',
		'Slovensko',
		48.5847,
		22.0353,
		'',
		'Krisovska%20lieskova-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krisovska-lieskova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Brezina',
		'Slovensko',
		48.54896194,
		21.554725,
		'',
		'Brezina-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brezina.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Cakov',
		'Slovensko',
		48.34027778,
		20.225,
		'',
		'Cakov-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cakov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dubno',
		'Slovensko',
		48.190555555,
		20.001666666,
		'',
		'Dubno-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trpín',
		'Slovensko',
		48.295833333,
		19.139166666,
		'',
		'Trpin-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mudroňovo',
		'Slovensko',
		47.833333,
		18.316667,
		'',
		'Mudronovo-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mudronovo.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľovce-Krnišov',
		'Slovensko',
		48.35,
		18.975,
		'',
		'Kralovce-krnisov-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kralovce-krnisov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Janova Lehota',
		'Slovensko',
		48.65611111,
		18.78305556,
		'Coat%20of%20arms%20of%20Janova%20Lehota.png',
		'Janova%20lehota-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Dolina',
		'Slovensko',
		48.1853,
		18.0308,
		'',
		'Velka%20dolina-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čierny Potok',
		'Slovensko',
		48.294166666,
		19.939444444,
		'',
		'Cierny%20potok-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierny-potok.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bystrany',
		'Slovensko',
		48.94944444,
		20.75805556,
		'',
		'Bystrany-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nadlice',
		'Slovensko',
		48.622222,
		18.25,
		'',
		'Nadlice-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nadlice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kesovce',
		'Slovensko',
		48.374722222,
		20.3525,
		'',
		'Kesovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bánovce nad Bebravou',
		'Slovensko',
		48.718611111,
		18.258055555,
		'Coat%20of%20Arms%20of%20B%C3%A1novce%20nad%20Bebravou.svg',
		'Banovce%20nad%20bebravou-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/banovce-nad-bebravou.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Častkovce',
		'Slovensko',
		48.6892,
		17.7806,
		'',
		'Castkovce-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ľuboriečka',
		'Slovensko',
		48.261111,
		19.526389,
		'',
		'Luboriecka-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rafajovce',
		'Slovensko',
		49.044444,
		21.733333,
		'',
		'Rafajovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nacina Ves',
		'Slovensko',
		48.81694444,
		21.85388889,
		'Coat%20of%20arms%20of%20Nacina%20Ves.png',
		'Nacina%20ves-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nacina-ves.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lešť',
		'Slovensko',
		48.35,
		19.28333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Uzovce',
		'Slovensko',
		49.083333333,
		21.183333333,
		'',
		'Uzovce-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/uzovce.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hlinné',
		'Slovensko',
		48.953333333,
		21.580555555,
		'',
		'Hlinne-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kračúnovce',
		'Slovensko',
		49.09444444,
		21.4875,
		'Kracunovce%20erb1.jpg',
		'Kracunovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kracunovce.jpg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerská Poloma',
		'Slovensko',
		48.71333333,
		20.47527778,
		'',
		'Gemerska%20poloma-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gemerska-poloma.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Soblahov',
		'Slovensko',
		48.86666667,
		18.08305556,
		'',
		'Soblahov-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/soblahov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Praha',
		'Slovensko',
		48.363888888,
		19.51,
		'Praha-coat-of-arms.png',
		'Praha-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lada',
		'Slovensko',
		49.043888888,
		21.357777777,
		'',
		'Lada-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lada.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Stráňany',
		'Slovensko',
		49.3678,
		20.541,
		'',
		'Stranany-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stranany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Sládkovičovo',
		'Slovensko',
		48.2,
		17.65,
		'Coat%20of%20arms%20of%20Sl%C3%A1dkovi%C4%8Dovo.png',
		'Sladkovicovo-galanta-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/sladkovicovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Naštice',
		'Slovensko',
		48.736388888,
		18.299444444,
		'',
		'Horne%20nastice-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tušice',
		'Slovensko',
		48.725,
		21.75,
		'',
		'Tusice-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tusice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šarkan',
		'Slovensko',
		47.8583,
		18.55,
		'',
		'Sarkan-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Adidovce',
		'Slovensko',
		49.015833333,
		22.036944444,
		'',
		'Adidovce-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Baloň',
		'Slovensko',
		47.831111111,
		17.670833333,
		'',
		'Balon-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/balon.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tokajík',
		'Slovensko',
		49.106388888,
		21.708888888,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hajnáčka',
		'Slovensko',
		48.2164,
		19.9526,
		'',
		'Hajnacka-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hajnacka.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Zbehňov',
		'Slovensko',
		48.688889,
		21.627778,
		'',
		'Zbehnov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Smilno',
		'Slovensko',
		49.384722222,
		21.349444444,
		'',
		'Smilno-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišské Čierne',
		'Slovensko',
		49.345277777,
		21.381388888,
		'',
		'Sarisske%20cierne-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lakšárska Nová Ves',
		'Slovensko',
		48.5775,
		17.185,
		'Coat%20of%20arms%20of%20Lak%C5%A1%C3%A1rska%20Nov%C3%A1%20Ves.png',
		'Laksarska%20nova%20ves-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/laksarska-nova-ves.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Cabaj-Čápor',
		'Slovensko',
		48.25,
		18.03333333,
		'',
		'Cabaj-capor-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hubice',
		'Slovensko',
		48.094722222,
		17.397222222,
		'',
		'Hubice-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hubice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kladzany',
		'Slovensko',
		48.886667,
		21.75,
		'Kladzany.svg',
		'Kladzany-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kladzany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Paňovce',
		'Slovensko',
		48.647222,
		21.063889,
		'',
		'Henckovce-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/panovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Trnovec nad Váhom',
		'Slovensko',
		48.14694444,
		17.92694444,
		'',
		'Trnovec%20nad%20vahom-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Cernina',
		'Slovensko',
		49.296944,
		21.473889,
		'Cernina-erb.jpg',
		'Cernina-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cernina.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Solčany',
		'Slovensko',
		48.5375,
		18.2,
		'',
		'Solcany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vinica',
		'Slovensko',
		48.11583333,
		19.12333333,
		'',
		'Vinica-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vinica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vrbov',
		'Slovensko',
		49.08888889,
		20.42361111,
		'',
		'Vrbov-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vrbov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pohronský Ruskov',
		'Slovensko',
		47.983333333,
		18.666666666,
		'',
		'Pohronsky%20ruskov-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pohronsky-ruskov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Meder',
		'Slovensko',
		47.85,
		17.766666666,
		'Coat%20of%20Arms%20of%20Ve%C4%BEk%C3%BD%20Meder.svg',
		'Velky%20meder-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bzenica',
		'Slovensko',
		48.52777778,
		18.74472222,
		'',
		'Bzenica-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čirč',
		'Slovensko',
		49.27833333,
		20.92555556,
		'',
		'Circ-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/circ.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tarnov',
		'Slovensko',
		49.320833,
		21.166667,
		'',
		'Tarnov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Prusy',
		'Slovensko',
		48.76666667,
		18.26666667,
		'',
		'Prusy-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prusy.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenská Volová',
		'Slovensko',
		48.9816,
		21.845,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kožuchovce',
		'Slovensko',
		49.320555555,
		21.704444444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kozuchovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Lapáš',
		'Slovensko',
		48.29,
		18.18583333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Čalomija',
		'Slovensko',
		48.085,
		19.230277777,
		'',
		'Mala%20calomija-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mala-calomija.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Livov',
		'Slovensko',
		49.251944444,
		21.088888888,
		'',
		'Livov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veselé',
		'Slovensko',
		48.546944444,
		17.735277777,
		'',
		'Vesele-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vesele.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Ida',
		'Slovensko',
		48.597777777,
		21.1675,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velka-ida.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Osrblie',
		'Slovensko',
		48.758611111,
		19.526388888,
		'',
		'Osrblie-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bunetice',
		'Slovensko',
		48.860277777,
		21.394166666,
		'',
		'Bunetice-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vaniškovce',
		'Slovensko',
		49.163611,
		21.3,
		'',
		'Vaniskovce-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vaniskovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Chmeľnica',
		'Slovensko',
		49.29527778,
		20.73138889,
		'',
		'Chmelnica-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chmelnica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hajtovka',
		'Slovensko',
		49.295833,
		20.772778,
		'',
		'Hajtovka-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hajtovka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kamenica nad Hronom',
		'Slovensko',
		47.83166667,
		18.72777778,
		'',
		'Kamenica%20nad%20hronom-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kamenica-nad-hronom.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zemianske Sady',
		'Slovensko',
		48.325,
		17.8208,
		'',
		'Zemianske%20sady-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Uherce',
		'Slovensko',
		48.606547222,
		18.437997222,
		'',
		'Velke%20uherce-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Koprivnica',
		'Slovensko',
		49.1575,
		21.396111111,
		'',
		'Koprivnica-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/koprivnica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kapince',
		'Slovensko',
		48.449167,
		17.975278,
		'',
		'Kapince-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Marcelová',
		'Slovensko',
		47.7901,
		18.2899,
		'',
		'Marcelova-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/marcelova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Čepčín',
		'Slovensko',
		48.893105555,
		18.808958333,
		'',
		'Ivachnova-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Iňa',
		'Slovensko',
		48.172222222,
		18.417777777,
		'',
		'Ina-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ina.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kukučínov',
		'Slovensko',
		48.091666666,
		18.7,
		'Kukucinov%20Shield.png',
		'Kukucinov-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kukucinov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Miková',
		'Slovensko',
		49.294166666,
		21.823166666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vlača',
		'Slovensko',
		49.048611111,
		21.511111111,
		'',
		'Vlaca-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Okoč',
		'Slovensko',
		47.89055556,
		17.80972222,
		'',
		'Okoc-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/okoc.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Poloma',
		'Slovensko',
		49.16666667,
		20.82777778,
		'',
		'Poloma-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/poloma.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lučenec',
		'Slovensko',
		48.331388888,
		19.670833333,
		'Coat%20of%20Arms%20of%20Lu%C4%8Denec.svg',
		'Lucenec-lucenec-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/lucenec.svg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hrubý Šúr',
		'Slovensko',
		48.16972222,
		17.42083333,
		'',
		'Hruby%20sur-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hruby-sur.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovské Matiašovce',
		'Slovensko',
		49.159166666,
		19.554444444,
		'',
		'Liptovske%20matiasovce-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nedožery-Brezany',
		'Slovensko',
		48.81611111,
		18.64777778,
		'Nedo%C5%BEery-Brezany%20erb.jpg',
		'Nedozery-brezany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nedozery-brezany.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Silica',
		'Slovensko',
		48.554167,
		20.520833,
		'',
		'Silica-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tichý Potok',
		'Slovensko',
		49.14666667,
		20.78527778,
		'',
		'Tichy%20potok-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bitarová',
		'Slovensko',
		49.20777778,
		18.67138889,
		'SVK%20Bitarov%C3%A1%20COA.gif',
		'Bitarova-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bitarova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hamuliakovo',
		'Slovensko',
		48.038611111,
		17.253055555,
		'Hamuliakovo.jpg',
		'Hamuliakovo-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hamuliakovo.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Orlov',
		'Slovensko',
		49.28277778,
		20.86666667,
		'Orlov.wappen.png',
		'Orlov-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/orlov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Chmeľovec',
		'Slovensko',
		49.083333333,
		21.3675,
		'',
		'Chmelovec-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ďanová',
		'Slovensko',
		48.976941944,
		18.914011944,
		'',
		'Danova-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/danova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nový Ruskov',
		'Slovensko',
		48.6481,
		21.6792,
		'',
		'Novy%20ruskov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/novy-ruskov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Rudňany',
		'Slovensko',
		48.88333333,
		20.68333333,
		'',
		'Rudnany-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rudnany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Radnovce',
		'Slovensko',
		48.3407,
		20.206,
		'',
		'Radnovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radnovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Oponice',
		'Slovensko',
		48.466666666,
		18.15,
		'',
		'Oponice-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oponice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Uhliská',
		'Slovensko',
		48.401944444,
		18.752777777,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pribeník',
		'Slovensko',
		48.39722222,
		22,
		'',
		'Pribenik-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rimavské Zalužany',
		'Slovensko',
		48.50055556,
		19.93555556,
		'',
		'Rimavske%20zaluzany-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podbiel',
		'Slovensko',
		49.30722222,
		19.48666667,
		'Podbiel%20CoA.png',
		'Podbiel-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podbiel.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Hoste',
		'Slovensko',
		48.6792,
		18.1583,
		'',
		'Velke%20hoste-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Kršteňany',
		'Slovensko',
		48.6388889,
		18.4255556,
		'',
		'Male%20krstenany-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-krstenany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bajany',
		'Slovensko',
		48.603333333,
		22.109722222,
		'',
		'Bajany-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bajany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rakovnica',
		'Slovensko',
		48.655556,
		20.458333,
		'',
		'Rakovnica-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rakovnica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rabčice',
		'Slovensko',
		49.50611111,
		19.51944444,
		'',
		'Rabcice-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rabcice.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Súlovce',
		'Slovensko',
		48.466666666,
		18.166666666,
		'',
		'Sulovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sulovce.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lučatín',
		'Slovensko',
		48.783333333,
		19.333333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lucatin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lovča',
		'Slovensko',
		48.572222,
		18.816667,
		'',
		'Lovca-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lovca.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Podbrezová',
		'Slovensko',
		48.810277777,
		19.538888888,
		'',
		'Podbrezova-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liešno',
		'Slovensko',
		48.8892,
		18.7658,
		'',
		'Liesno-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Diakovce',
		'Slovensko',
		48.135,
		17.84055556,
		'',
		'Diakovce-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/diakovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplínske Jastrabie',
		'Slovensko',
		48.4979,
		21.7758,
		'',
		'Zemplinske%20jastrabie-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemplinske-jastrabie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Leopoldov',
		'Slovensko',
		48.446388888,
		17.768055555,
		'Coat%20of%20arms%20of%20Leopoldov.png',
		'Leopoldov-hlohovec-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/leopoldov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nižné Ružbachy',
		'Slovensko',
		49.2815,
		20.5768,
		'',
		'Nizne%20ruzbachy-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizne-ruzbachy.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jasov',
		'Slovensko',
		48.68305556,
		20.97416667,
		'Jasov-coa.png',
		'Jasov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jasov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Brestovec',
		'Slovensko',
		48.793333333,
		17.566388888,
		'',
		'Brestovec-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brestovec.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lenartov',
		'Slovensko',
		49.31,
		21.020833,
		'',
		'Lenartov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lenartov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hertník',
		'Slovensko',
		49.20722222,
		21.23833333,
		'Coat%20of%20arms%20of%20Hertnik.png',
		'Hertnik-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hertnik.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Šíd',
		'Slovensko',
		48.2728994,
		19.8811694,
		'',
		'Sid-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vojany',
		'Slovensko',
		48.57222222,
		21.99166667,
		'',
		'Vojany-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Borové',
		'Slovensko',
		49.198333333,
		19.516666666,
		'',
		'Velke%20borove-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-borove.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Tibava',
		'Slovensko',
		48.741667,
		22.208333,
		'',
		'Tibava-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Orechová',
		'Slovensko',
		48.705556,
		22.225556,
		'',
		'Orechova-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/orechova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Chlebany',
		'Slovensko',
		48.6,
		18.23333333,
		'',
		'Horne%20chlebany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lúč na Ostrove',
		'Slovensko',
		47.975,
		17.522222222,
		'',
		'Luc%20na%20ostrove-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/luc-na-ostrove.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ipeľské Úľany',
		'Slovensko',
		48.133333333,
		19.05,
		'',
		'Ipelske%20ulany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ipelske-ulany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kľačany',
		'Slovensko',
		48.388611111,
		17.873611111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klacany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Čausa',
		'Slovensko',
		48.799444444,
		18.700833333,
		'',
		'Mala%20causa-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyškovce nad Ipľom',
		'Slovensko',
		48.05,
		18.866666666,
		'',
		'Vyskovce%20nad%20iplom-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vyskovce-nad-iplom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Diviaky nad Nitricou',
		'Slovensko',
		48.76416667,
		18.49277778,
		'',
		'Diviaky%20nad%20nitricou-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kokošovce',
		'Slovensko',
		48.944722222,
		21.335833333,
		'',
		'Kokosovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kokosovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tekovský Hrádok',
		'Slovensko',
		48.166666666,
		18.55,
		'Coat%20of%20Arms%20of%20Tekovsk%C3%BD%20Hr%C3%A1dok.svg',
		'Tekovsky%20hradok-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tekovsky-hradok.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Trstín',
		'Slovensko',
		48.52777778,
		17.46388889,
		'',
		'Trstin-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trstin.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kopčany',
		'Slovensko',
		48.788611111,
		17.115555555,
		'Erb%20kopcany.jpg',
		'Kopcany-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kopcany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Radatice',
		'Slovensko',
		48.93222222,
		21.18777778,
		'',
		'Radatice-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radatice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rykynčice',
		'Slovensko',
		48.197222,
		18.969444,
		'',
		'Rykyncice-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rykyncice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Strihovce',
		'Slovensko',
		48.896944444,
		22.276111111,
		'Strihovce%20erb%20with%20text.jpg',
		'Strihovce-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/strihovce.jpg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Jaklovce',
		'Slovensko',
		48.87444444,
		20.99444444,
		'',
		'Jaklovce-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jaklovce.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Rešica',
		'Slovensko',
		48.5425,
		21.04,
		'',
		'Resica-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vajkovce',
		'Slovensko',
		48.783333333,
		21.320833333,
		'',
		'Vajkovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vajkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hrašné',
		'Slovensko',
		48.74888889,
		17.66444444,
		'',
		'Hrasne-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Uzovské Pekľany',
		'Slovensko',
		49.0864,
		21.0235,
		'',
		'Uzovske%20peklany-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Skalka nad Váhom',
		'Slovensko',
		48.925,
		18.06666667,
		'',
		'Skalka%20nad%20vahom-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/skalka-nad-vahom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ličartovce',
		'Slovensko',
		48.876388888,
		21.244722222,
		'',
		'Licartovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/licartovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bojnice',
		'Slovensko',
		48.782222222,
		18.586111111,
		'Coat%20of%20Arms%20of%20Bojnice.svg',
		'Bojnice-prievidza-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/bojnice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bardoňovo',
		'Slovensko',
		48.116667,
		18.416667,
		'Erb%20Bardo%C5%88ovo.png',
		'Bardonovo-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Panické Dravce',
		'Slovensko',
		48.283055555,
		19.651666666,
		'',
		'Panicke%20dravce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/panicke-dravce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ondrejovce',
		'Slovensko',
		48.133333333,
		18.516666666,
		'Ondrejovce-erb.jpg',
		'Ondrejovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rudinská',
		'Slovensko',
		49.313889,
		18.719444,
		'',
		'Rudinska-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rudinska.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Prašice',
		'Slovensko',
		48.64166667,
		18.10416667,
		'',
		'Prasice-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Padarovce',
		'Slovensko',
		48.4575,
		20.07,
		'',
		'Padarovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zlatníky',
		'Slovensko',
		48.7123,
		18.1219,
		'',
		'Zlatniky-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zlatniky.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Počúvadlo',
		'Slovensko',
		48.36666667,
		18.83555556,
		'',
		'Pocuvadlo-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Úľany nad Žitavou',
		'Slovensko',
		48.1069,
		18.2386,
		'',
		'Ulany%20nad%20zitavou-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Betlanovce',
		'Slovensko',
		48.980555555,
		20.39,
		'',
		'Betlanovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/betlanovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Súdovce',
		'Slovensko',
		48.208888888,
		18.836111111,
		'',
		'Sudovce-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sudovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Teriakovce',
		'Slovensko',
		48.4336,
		19.9663,
		'Erb%20Velke%20Teriakovce.jpg',
		'Velke%20teriakovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-teriakovce.jpg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Jovice',
		'Slovensko',
		48.631389,
		20.55,
		'',
		'Jovice-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jovice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rovinka',
		'Slovensko',
		48.097777777,
		17.234722222,
		'',
		'Rovinka-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rovinka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bajtava',
		'Slovensko',
		47.85,
		18.75,
		'',
		'Bajtava-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ubľa',
		'Slovensko',
		48.899166666,
		22.388888888,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ubla.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Svinice',
		'Slovensko',
		48.458333,
		21.880556,
		'',
		'Svinice-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Seč',
		'Slovensko',
		48.2,
		18.55,
		'',
		'Horna%20sec-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horna-sec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bajka',
		'Slovensko',
		48.15,
		18.516666666,
		'',
		'Bajka-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kostolec',
		'Slovensko',
		49.126388888,
		18.529722222,
		'',
		'Kostolec-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nána',
		'Slovensko',
		47.81277778,
		18.70277778,
		'',
		'Nana-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrubov',
		'Slovensko',
		49.094444,
		21.8625,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Blažice',
		'Slovensko',
		48.666667,
		21.416667,
		'',
		'Blazice-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/blazice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Mýto',
		'Slovensko',
		48.010277777,
		17.754444444,
		'',
		'Horne%20myto-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-myto.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kočovce',
		'Slovensko',
		48.75,
		17.88333333,
		'',
		'Kocovce-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zlatá Idka',
		'Slovensko',
		48.751666666,
		21.006388888,
		'',
		'Zlata%20idka-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zlata-idka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zlatník',
		'Slovensko',
		48.9667,
		21.5404,
		'',
		'Zlatnik-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Petkovce',
		'Slovensko',
		49.001666666,
		21.598055555,
		'',
		'Petkovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/petkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tvrdomestice',
		'Slovensko',
		48.6375,
		18.133333,
		'',
		'Tvrdomestice-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bátorove Kosihy',
		'Slovensko',
		47.830833333,
		18.410833333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/batorove-kosihy.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Podtureň',
		'Slovensko',
		49.05416667,
		19.69166667,
		'',
		'Podturen-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podturen.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Zbojné',
		'Slovensko',
		49.139897222,
		21.996147222,
		'',
		'Zbojne-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pružina',
		'Slovensko',
		49.0165,
		18.4746,
		'',
		'Pruzina-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pruzina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ruská Volová',
		'Slovensko',
		48.9431,
		22.3672,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jastrabá',
		'Slovensko',
		48.633055555,
		18.933333333,
		'',
		'Jastraba-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bajerovce',
		'Slovensko',
		49.211944444,
		20.794722222,
		'',
		'Bajerovce-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bajerovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Červený Hrádok',
		'Slovensko',
		48.3019,
		18.3864,
		'',
		'Cerveny%20hradok-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Arnutovce',
		'Slovensko',
		48.979166666,
		20.495277777,
		'',
		'Arnutovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/arnutovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ivanice',
		'Slovensko',
		48.3282,
		20.2367,
		'',
		'Ivanice-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čeľovce',
		'Slovensko',
		48.6,
		21.633333,
		'%C4%8Ce%C4%BEovce%20erb.gif',
		'Celovce-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/celovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Držkovce',
		'Slovensko',
		48.7325,
		18.17972222,
		'',
		'Velke%20drzkovce-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-drzkovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hoste',
		'Slovensko',
		48.26055556,
		17.63888889,
		'Coat%20of%20arms%20of%20Hoste.png',
		'Hoste-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hoste.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Folkmar',
		'Slovensko',
		48.85694444,
		21.01388889,
		'',
		'Velky%20folkmar-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-folkmar.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Hanušovce nad Topľou',
		'Slovensko',
		49.026388888,
		21.500277777,
		'Coat%20of%20arms%20of%20Hanu%C5%A1ovce%20nad%20Top%C4%BEou.png',
		'Hanusovce%20nad%20toplou-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/hanusovce-nad-toplou.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Osuské',
		'Slovensko',
		48.624166666,
		17.440833333,
		'Osusk%C3%A9%20obec%2001.jpg',
		'Osuske-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/osuske.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Stupava',
		'Slovensko',
		48.283333333,
		17.033333333,
		'Coat%20of%20Arms%20of%20Stupava.svg',
		'Stupava-malacky-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/stupava.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hankovce',
		'Slovensko',
		49.0283,
		21.9467,
		'',
		'Hankovce-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hankovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bajerov',
		'Slovensko',
		48.953055555,
		21.114444444,
		'',
		'Bajerov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bajerov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tekovská Breznica',
		'Slovensko',
		48.38333333,
		18.61666667,
		'',
		'Tekovska%20breznica-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zbudza',
		'Slovensko',
		48.813333,
		21.892778,
		'',
		'Zbudza-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zbudza.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čeľadince',
		'Slovensko',
		48.5125,
		18.170833333,
		'',
		'Celadince-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pavlovce nad Uhom',
		'Slovensko',
		48.6125,
		22.06666667,
		'',
		'Pavlovce%20nad%20uhom-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Oravská Jasenica',
		'Slovensko',
		49.388611111,
		19.435833333,
		'',
		'Oravska%20jasenica-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oravska-jasenica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Leváre',
		'Slovensko',
		48.503055555,
		17.001247222,
		'',
		'Velke%20levare-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Divinka',
		'Slovensko',
		49.252778,
		18.697222,
		'SVK%20Divinka%20COA.gif',
		'Divinka-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bajč',
		'Slovensko',
		47.928056,
		18.205833,
		'',
		'Bajcs-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bajc.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kačanov',
		'Slovensko',
		48.611944,
		21.845556,
		'',
		'Kacanov-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kacanov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Domaňovce',
		'Slovensko',
		48.963056,
		20.659444,
		'',
		'Domanovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Baka',
		'Slovensko',
		47.905555555,
		17.525,
		'',
		'Baka-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Staškovce',
		'Slovensko',
		49.279166666,
		21.754166666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/staskovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplínsky Branč',
		'Slovensko',
		48.5434,
		21.7219,
		'',
		'Zemplinsky%20branc-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemplinsky-branc.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ruský Potok',
		'Slovensko',
		49.028611111,
		22.410277777,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rusky-potok.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Iža',
		'Slovensko',
		47.75055556,
		18.23333333,
		'Izsa-c%C3%ADmer.gif',
		'Iza-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/iza.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hažín nad Cirochou',
		'Slovensko',
		48.93055556,
		21.96111111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hazin-nad-cirochou.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Žitavce',
		'Slovensko',
		48.200833,
		18.299722,
		'',
		'Zitavce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nové Sady',
		'Slovensko',
		48.41555556,
		17.98138889,
		'',
		'Nove%20sady-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nove-sady.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Riečka',
		'Slovensko',
		48.34,
		20.331111111,
		'',
		'Riecka-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/riecka.gif'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pavľany',
		'Slovensko',
		49.058333,
		20.7125,
		'',
		'Pavlany-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Salka',
		'Slovensko',
		47.887777777,
		18.755555555,
		'',
		'Salka-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/salka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Blatnica',
		'Slovensko',
		48.936944444,
		18.926666666,
		'Blatnica%2021%20Slovakia%2020.jpg',
		'Blatnica-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/blatnica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Fiľakovské Kováče',
		'Slovensko',
		48.2926,
		19.7745,
		'',
		'Filakovske%20kovace-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/filakovske-kovace.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Opatovce nad Nitrou',
		'Slovensko',
		48.7626,
		18.5708,
		'',
		'Opatovce%20nad%20nitrou-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/opatovce-nad-nitrou.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bacúrov',
		'Slovensko',
		48.519722222,
		19.058611111,
		'',
		'Bacurov-zvolen-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lastovce',
		'Slovensko',
		48.5375,
		21.626389,
		'',
		'Lastovce-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lastovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Blhovce',
		'Slovensko',
		48.273333333,
		19.953055555,
		'',
		'Blhovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/blhovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lovčica-Trubín',
		'Slovensko',
		48.61888889,
		18.79555556,
		'Coat%20of%20arms%20of%20Lov%C4%8Dica-Trub%C3%ADn.png',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Devičany',
		'Slovensko',
		48.3236,
		18.7074,
		'',
		'Devicany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/devicany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bojničky',
		'Slovensko',
		48.391666666,
		17.796944444,
		'',
		'Bojnicky-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bystrička',
		'Slovensko',
		49.049444444,
		18.878333333,
		'',
		'Bystricka-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bystricka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Čeláre',
		'Slovensko',
		48.1418,
		19.4907,
		'',
		'Celare-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/celare.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kameňany',
		'Slovensko',
		48.5762,
		20.1922,
		'',
		'Kamenany-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Beladice',
		'Slovensko',
		48.34166667,
		18.28805556,
		'ERBBELADICE.jpg',
		'Beladice-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/beladice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bôrka',
		'Slovensko',
		48.631944,
		20.764722,
		'',
		'Borka-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/borka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Babín',
		'Slovensko',
		49.332222222,
		19.379444444,
		'',
		'Babin-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/babin.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Šimonovce',
		'Slovensko',
		48.2733,
		20.1127,
		'',
		'Simonovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/simonovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Geraltov',
		'Slovensko',
		49.138055555,
		21.258888888,
		'Coat%20of%20arms%20Geraltov.gif',
		'Geraltov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/geraltov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mošurov',
		'Slovensko',
		49.1202,
		21.2491,
		'',
		'Mosurov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Babinec',
		'Slovensko',
		48.511666666,
		20.005,
		'',
		'Babinec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jurkova Voľa',
		'Slovensko',
		49.321666666,
		21.510833333,
		'',
		'Jurkova%20vola-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jurkova-vola.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Strekov',
		'Slovensko',
		47.90166667,
		18.41888889,
		'',
		'Strekov-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/strekov.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Spišský Hrušov',
		'Slovensko',
		48.94444444,
		20.70555556,
		'Spissky%20Hrusov%20Coat%20Arms%201.jpg',
		'Spissky%20hrusov-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spissky-hrusov.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bačka',
		'Slovensko',
		48.4425,
		22.050833333,
		'',
		'Backa-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/backa.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Babindol',
		'Slovensko',
		48.283333,
		18.25,
		'',
		'Babindol-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Dravce',
		'Slovensko',
		48.346388888,
		19.837222222,
		'',
		'Velke%20dravce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Málinec',
		'Slovensko',
		48.49722222,
		19.68055556,
		'',
		'Malinec-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/malinec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nálepkovo',
		'Slovensko',
		48.841666666,
		20.62,
		'Coa%20Slovakia%20Town%20Mer%C3%A9ny.svg',
		'Nalepkovo-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nalepkovo.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Topoľnica',
		'Slovensko',
		48.172222,
		17.791667,
		'',
		'Topolnica-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/topolnica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Šebastová',
		'Slovensko',
		49.014166666,
		21.326111111,
		'',
		'Vysna%20sebastova-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Komárnik',
		'Slovensko',
		49.375277777,
		21.696111111,
		'',
		'Nizny%20komarnik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-komarnik.jpg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Kysucké Nové Mesto',
		'Slovensko',
		49.3,
		18.783333333,
		'Coat%20of%20Arms%20of%20Kysuck%C3%A9%20Nov%C3%A9%20Mesto.svg',
		'Kysucke%20nove%20mesto-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/kysucke-nove-mesto.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Šterusy',
		'Slovensko',
		48.59888889,
		17.68083333,
		'',
		'Sterusy-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sterusy.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pohronská Polhora',
		'Slovensko',
		48.75527778,
		19.79916667,
		'',
		'Pohronska%20polhora-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tvrdošín',
		'Slovensko',
		49.3336,
		19.5551,
		'Coat%20of%20Arms%20of%20Tvrdo%C5%A1%C3%ADn.svg',
		'Tvrdosin-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/tvrdosin.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Jablonové',
		'Slovensko',
		48.348611111,
		17.096388888,
		'',
		'Jablonove-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Tŕňa',
		'Slovensko',
		48.45,
		21.68333333,
		'',
		'Mala%20trna-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mala-trna.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Lom nad Rimavicou',
		'Slovensko',
		48.641666666,
		19.648611111,
		'',
		'Lom%20nad%20rimavicou-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lom-nad-rimavicou.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Súľov-Hradná',
		'Slovensko',
		49.165,
		18.5884,
		'',
		'Sulov%20hradna-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Ripňany',
		'Slovensko',
		48.50305556,
		17.98361111,
		'',
		'Velke%20ripnany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Juskova Voľa',
		'Slovensko',
		48.879166666,
		21.565277777,
		'',
		'Juskova%20vola-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/juskova-vola.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Búč',
		'Slovensko',
		47.806666666,
		18.443055555,
		'',
		'Buc-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/buc.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Hanková',
		'Slovensko',
		48.748611111,
		20.313888888,
		'',
		'Hankova-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krásna Ves',
		'Slovensko',
		48.83333333,
		18.23333333,
		'',
		'Krasna%20ves-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krasna-ves.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Luhyňa',
		'Slovensko',
		48.488889,
		21.633333,
		'',
		'Luhyna-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/luhyna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Humenné',
		'Slovensko',
		48.930555555,
		21.912222222,
		'Coat%20of%20arms%20of%20Humenn%C3%A9.png',
		'Humenne-humenne-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/humenne.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Valice',
		'Slovensko',
		48.45,
		20.195833333,
		'',
		'Valice-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/valice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Revúcka Lehota',
		'Slovensko',
		48.6728,
		20.1812,
		'',
		'Revucka%20lehota-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Turá',
		'Slovensko',
		48.777222222,
		17.695555555,
		'Coat%20of%20arms%20of%20Star%C3%A1%20Tur%C3%A1.png',
		'Stara%20tura-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šemša',
		'Slovensko',
		48.675,
		21.113889,
		'',
		'Semsa-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Adamovské Kochanovce',
		'Slovensko',
		48.84527778,
		17.91777778,
		'SVK%20Adamovsk%20COA.jpg',
		'Adamovske%20kochanovce-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/adamovske-kochanovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Chynorany',
		'Slovensko',
		48.60833333,
		18.27361111,
		'',
		'Chynorany-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Bar',
		'Slovensko',
		47.965833333,
		17.686388888,
		'',
		'Dolny%20bar-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-bar.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Baška',
		'Slovensko',
		48.70666667,
		21.18083333,
		'',
		'Baska-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čižatice',
		'Slovensko',
		48.7968,
		21.3928,
		'',
		'Cizatice-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Keť',
		'Slovensko',
		47.966666666,
		18.566666666,
		'',
		'Ket-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ket.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Horný Tisovník',
		'Slovensko',
		48.415555555,
		19.363333333,
		'',
		'Horny%20tisovnik-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horny-tisovnik.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Slavošovce',
		'Slovensko',
		48.716666666,
		20.283333333,
		'',
		'Slavosovce-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slavosovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lopušné Pažite',
		'Slovensko',
		49.2785,
		18.8295,
		'',
		'Lopusne%20pazite-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Cejkov',
		'Slovensko',
		48.468055555,
		21.762222222,
		'Cejkov%20erb.gif',
		'Cejkov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cejkov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pohranice',
		'Slovensko',
		48.33138889,
		18.18388889,
		'',
		'Pohranice-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pohranice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Sedlica',
		'Slovensko',
		49.043611111,
		22.513333333,
		'',
		'Nova%20sedlica-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-sedlica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Studenec',
		'Slovensko',
		49.01305556,
		20.77,
		'',
		'Studenec-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/studenec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rohovce',
		'Slovensko',
		47.997222222,
		17.408333333,
		'',
		'Rohovce-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rohovce.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rohov',
		'Slovensko',
		48.7266,
		17.3451,
		'',
		'Rohov-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tomášikovo',
		'Slovensko',
		48.08388889,
		17.69305556,
		'',
		'Tomasikovo-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tomasikovo.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Čičarovce',
		'Slovensko',
		48.5401,
		22.0255,
		'',
		'Cicarovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tuhrina',
		'Slovensko',
		48.9,
		21.408333,
		'',
		'Tuhrina-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tuhrina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lišov',
		'Slovensko',
		48.2266,
		18.8653,
		'',
		'Lisov-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trenčianske Teplice',
		'Slovensko',
		48.910555555,
		18.166111111,
		'Coat%20of%20Arms%20of%20Tren%C4%8Dianske%20Teplice.svg',
		'Trencianske%20teplice-trencin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/trencianske-teplice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Detrík',
		'Slovensko',
		49.043333,
		21.621389,
		'',
		'Detrik-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/detrik.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ladmovce',
		'Slovensko',
		48.412222,
		21.780556,
		'',
		'Ladmovce-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ladmovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Seniakovce',
		'Slovensko',
		48.833333333,
		21.3,
		'',
		'Seniakovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/seniakovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Častkov',
		'Slovensko',
		48.75,
		17.35,
		'',
		'Castkov-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pinciná',
		'Slovensko',
		48.358333,
		19.761111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Zahorany',
		'Slovensko',
		48.351111111,
		19.900833333,
		'',
		'Dolne%20zahorany-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hajná Nová Ves',
		'Slovensko',
		48.53333333,
		18.03333333,
		'',
		'Hajna%20nova%20ves-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Petrovice',
		'Slovensko',
		49.266666666,
		18.533333333,
		'',
		'Petrovice-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Spišský Štiavnik',
		'Slovensko',
		48.995,
		20.36,
		'',
		'Spissky%20stiavnik-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spissky-stiavnik.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Libichava',
		'Slovensko',
		48.670833,
		18.172222,
		'',
		'Libichava-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/libichava.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vlkovce',
		'Slovensko',
		49.05,
		20.5,
		'',
		'Vlkovce-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čermany',
		'Slovensko',
		48.466667,
		18.033333,
		'',
		'Cermany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Smižany',
		'Slovensko',
		48.958402777,
		20.517652777,
		'Coat%20of%20Arms%20of%20Smi%C5%BEany.svg',
		'Smizany-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/smizany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Cigla',
		'Slovensko',
		49.358888888,
		21.396666666,
		'Cigla1.JPG',
		'Cigla-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cigla.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Levice',
		'Slovensko',
		48.213611111,
		18.606944444,
		'Coat%20of%20Arms%20of%20Levice.svg',
		'Flag%20of%20L%C3%A9va%20%281941%29.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/levice.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Počarová',
		'Slovensko',
		49.069444444,
		18.513611111,
		'',
		'Pocarova-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Spišské Vlachy',
		'Slovensko',
		48.949722222,
		20.797222222,
		'Coat%20of%20Arms%20of%20Spi%C5%A1sk%C3%A9%20Vlachy.svg',
		'Spisske%20vlachy-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/spisske-vlachy.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná',
		'Slovensko',
		48.53638889,
		17.65277778,
		'',
		'Nizna-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Varadka',
		'Slovensko',
		49.4125,
		21.383333,
		'',
		'Varadka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Kelča',
		'Slovensko',
		49.05972222,
		21.69444444,
		'',
		'Nova%20kelca-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-kelca.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľkrop',
		'Slovensko',
		49.240277777,
		21.747222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velkrop.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Beluša',
		'Slovensko',
		49.06527778,
		18.32777778,
		'Coat%20of%20Arms%20of%20Belu%C5%A1a.svg',
		'Belusa-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/belusa.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Opava',
		'Slovensko',
		48.195833333,
		19.177222222,
		'',
		'Opava-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Barca',
		'Slovensko',
		48.3731,
		20.2297,
		'',
		'Barca-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Babie',
		'Slovensko',
		49.069444444,
		21.492222222,
		'',
		'Babie-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Henclová',
		'Slovensko',
		48.785833333,
		20.596666666,
		'',
		'Henclova-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Borové',
		'Slovensko',
		49.2273,
		19.5328,
		'',
		'Male%20borove-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-borove.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dudince',
		'Slovensko',
		48.168611111,
		18.88,
		'Coat%20of%20Arms%20of%20Dudince.svg',
		'Dudince-krupina-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/dudince.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Strháre',
		'Slovensko',
		48.249166666,
		19.392777777,
		'',
		'Dolne%20strhare-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-strhare.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Turčiansky Ďur',
		'Slovensko',
		48.952777777,
		18.841666666,
		'',
		'Turciansky%20dur-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hájske',
		'Slovensko',
		48.25361111,
		17.86861111,
		'',
		'Hajske-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mlynica',
		'Slovensko',
		49.10138889,
		20.31416667,
		'SVK%20Mlynica%20COA.png',
		'Mlynica-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mlynica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ďačov',
		'Slovensko',
		49.147778,
		20.928056,
		'',
		'Dacov-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tupá',
		'Slovensko',
		48.1075,
		18.889722222,
		'',
		'Tupa-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slanské Nové Mesto',
		'Slovensko',
		48.631111111,
		21.522777777,
		'',
		'Slanske%20nove%20mesto-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slanske-nove-mesto.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Liešťany',
		'Slovensko',
		48.8248,
		18.4795,
		'',
		'Liestany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liestany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhá nad Kysucou',
		'Slovensko',
		49.389444444,
		18.640833333,
		'',
		'Dlha%20nad%20kysucou-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Neded',
		'Slovensko',
		48.02083333,
		17.96666667,
		'',
		'Neded-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/neded.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Slatinské Lazy',
		'Slovensko',
		48.500833333,
		19.3025,
		'',
		'Slatinske%20lazy-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slatinske-lazy.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Brusno',
		'Slovensko',
		48.8,
		19.383333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brusno.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Slopná',
		'Slovensko',
		49.0503,
		18.407,
		'',
		'Slopna-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Radimov',
		'Slovensko',
		48.75,
		17.2,
		'Erb%20radimov.GIF',
		'Radimov-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radimov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jarabina',
		'Slovensko',
		49.3348,
		20.6561,
		'',
		'Jarabina-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jarabina.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Leváre',
		'Slovensko',
		48.513889,
		20.254167,
		'',
		'Levare-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rokytov',
		'Slovensko',
		49.316667,
		21.188889,
		'',
		'Rokytov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rokytov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Okružná',
		'Slovensko',
		49.03333333,
		21.38333333,
		'',
		'Okruzna-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/okruzna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Chanava',
		'Slovensko',
		48.3377,
		20.2982,
		'',
		'Chanava-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ješkova Ves',
		'Slovensko',
		48.54916667,
		18.34416667,
		'',
		'Jeskova%20ves-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jeskova-ves.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Studienka',
		'Slovensko',
		48.52722222,
		17.13888889,
		'SVK%20Studienka%20COA.jpg',
		'Studienka-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/studienka.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Úľany',
		'Slovensko',
		48.16421,
		17.57461,
		'',
		'Velke%20ulany-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lechnica',
		'Slovensko',
		49.380556,
		20.408333,
		'',
		'Lechnica-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vikartovce',
		'Slovensko',
		48.993611111,
		20.1525,
		'',
		'Vikartovce-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vikartovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kalinovo',
		'Slovensko',
		48.39444444,
		19.70722222,
		'',
		'Kalinovo-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalinovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kobeliarovo',
		'Slovensko',
		48.74444444,
		20.37222222,
		'',
		'Kobeliarovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenská Ľupča',
		'Slovensko',
		48.7655,
		19.2758,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gáň',
		'Slovensko',
		48.233333333,
		17.716666666,
		'',
		'Gan-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gan.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Obid',
		'Slovensko',
		47.77777778,
		18.64583333,
		'',
		'Obid-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/obid.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hraň',
		'Slovensko',
		48.544722,
		21.788889,
		'',
		'Hran-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hran.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kluknava',
		'Slovensko',
		48.92361111,
		20.94166667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kostolište',
		'Slovensko',
		48.44583333,
		16.98638889,
		'',
		'Kostoliste-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kostoliste.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Poľný Kesov',
		'Slovensko',
		48.16305556,
		18.06333333,
		'',
		'Polny%20kesov-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Čierna',
		'Slovensko',
		49.0917,
		18.5889,
		'Ve%C4%BEk%C3%A1%20%C4%8Cierna.jpg',
		'Velka%20cierna-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velka-cierna.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Orovnica',
		'Slovensko',
		48.389722,
		18.594444,
		'',
		'Orovnica-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dekýš',
		'Slovensko',
		48.396667,
		18.815278,
		'',
		'Dekys-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hliník nad Hronom',
		'Slovensko',
		48.54361111,
		18.78694444,
		'Coat%20of%20Arms%20of%20Hlin%C3%ADk%20nad%20Hronom.svg',
		'Hlinik%20nad%20hronom-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hlinik-nad-hronom.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lipník',
		'Slovensko',
		48.7802858,
		18.7112658,
		'',
		'Nova%20lesna-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lipnik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Žarnov',
		'Slovensko',
		48.5833,
		20.9333,
		'',
		'Zarnov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zarnov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Petrovo',
		'Slovensko',
		48.71666667,
		20.36666667,
		'',
		'Petrovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/petrovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Stredné Plachtince',
		'Slovensko',
		48.226944444,
		19.292222222,
		'',
		'Stredne%20plachtince-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stredne-plachtince.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vištuk',
		'Slovensko',
		48.334444444,
		17.395277777,
		'',
		'Vistuk-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vistuk.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Stráňavy',
		'Slovensko',
		49.172222,
		18.820278,
		'',
		'Stranavy-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stranavy.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Mojmírovce',
		'Slovensko',
		48.20694444,
		18.06388889,
		'',
		'Mojmirovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mojmirovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Radoma',
		'Slovensko',
		49.2,
		21.565277777,
		'',
		'Radoma-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radoma.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lenartovce',
		'Slovensko',
		48.2988,
		20.3101,
		'',
		'Lenartovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lenartovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malinovo',
		'Slovensko',
		48.15277778,
		17.29444444,
		'',
		'Malinovo-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/malinovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krahule',
		'Slovensko',
		48.72555556,
		18.94027778,
		'KrahuleWappen.gif',
		'Krahule-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Buglovce',
		'Slovensko',
		48.986111,
		20.6975,
		'',
		'Buglovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/buglovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Čierna',
		'Slovensko',
		49.1,
		18.6,
		'',
		'Mala%20cierna-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Modrová',
		'Slovensko',
		48.640194444,
		17.899083333,
		'',
		'Modrova-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/modrova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dedinky',
		'Slovensko',
		48.8675,
		20.38083333,
		'',
		'Dedinky-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dedinky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Blatné Revištia',
		'Slovensko',
		48.737222222,
		22.079722222,
		'',
		'Blatne%20revistia-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Runina',
		'Slovensko',
		49.07194444,
		22.40166667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovský Ján',
		'Slovensko',
		49.04916667,
		19.67694444,
		'Liptovsk%C3%BD%20J%C3%A1n%20-%20CoA.jpg',
		'Liptovsky%20jan-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovsky-jan.jpg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rudno nad Hronom',
		'Slovensko',
		48.43111111,
		18.68611111,
		'',
		'Rudno%20nad%20hronom-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rudno-nad-hronom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pôtor',
		'Slovensko',
		48.2343717,
		19.4216625,
		'',
		'Potor-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/potor.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Blahová',
		'Slovensko',
		48.085833333,
		17.540555555,
		'',
		'Blahova-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Harhaj',
		'Slovensko',
		49.188047222,
		21.419497222,
		'',
		'Harhaj-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/harhaj.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ratka',
		'Slovensko',
		48.24527778,
		19.785,
		'',
		'Ratka-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Skalité',
		'Slovensko',
		49.497222222,
		18.898333333,
		'SVK%20Skalite%20erb.svg',
		'Skalite-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/skalite.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Gregorovce',
		'Slovensko',
		49.068611111,
		21.205833333,
		'',
		'Gregorovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gregorovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Krajná Poľana',
		'Slovensko',
		49.36388889,
		21.68611111,
		'',
		'Krajna%20polana-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krajna-polana.jpg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Veličná',
		'Slovensko',
		49.204722222,
		19.246388888,
		'',
		'Velicna-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Mača',
		'Slovensko',
		48.2225,
		17.64,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Livovská Huta',
		'Slovensko',
		49.24416667,
		21.03194444,
		'',
		'Livovska%20huta-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/livovska-huta.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Včelince',
		'Slovensko',
		48.385706111,
		20.304248611,
		'',
		'Vcelince-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vcelince.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lúčka',
		'Slovensko',
		48.63333333,
		20.71666667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lucka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lipovec',
		'Slovensko',
		49.127777777,
		18.925,
		'',
		'Lipovec-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lipovec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jur nad Hronom',
		'Slovensko',
		48.125277777,
		18.627222222,
		'',
		'Jur%20nad%20hronom-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Práznovce',
		'Slovensko',
		48.566667,
		18.213889,
		'',
		'Praznovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hontianska Vrbica',
		'Slovensko',
		48.133333333,
		18.716666666,
		'',
		'Hontianska%20vrbica-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hontianska-vrbica.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Pitelová',
		'Slovensko',
		48.601389,
		18.926389,
		'',
		'Pitelova-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pitelova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Staškov',
		'Slovensko',
		49.422258333,
		18.695613888,
		'',
		'Staskov-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/staskov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Senné',
		'Slovensko',
		48.31111111,
		19.39583333,
		'',
		'Senne-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/senne.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Šrobárová',
		'Slovensko',
		47.803889,
		18.324722,
		'',
		'Srobarova-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/srobarova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Priechod',
		'Slovensko',
		48.779167,
		19.233333,
		'',
		'Priechod-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/priechod.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ondavské Matiašovce',
		'Slovensko',
		48.9348,
		21.7459,
		'',
		'Ondavske%20matiasovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Dedina',
		'Slovensko',
		48.27888889,
		18.64138889,
		'',
		'Nova%20dedina-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Muránska Zdychava',
		'Slovensko',
		48.7375,
		20.139722222,
		'',
		'Muranska%20zdychava-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vysočany',
		'Slovensko',
		48.679167,
		18.316667,
		'',
		'Vysocany-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Matovce',
		'Slovensko',
		49.138889,
		21.544444,
		'Erb%20Ma%C5%A5ovce.jpg',
		'Matovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/matovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Straciny',
		'Slovensko',
		48.21666667,
		19.41666667,
		'',
		'Male%20straciny-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jasenica',
		'Slovensko',
		49.17972222,
		18.45,
		'Erbjasenica.gif',
		'Jasenica-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Víťaz',
		'Slovensko',
		48.97178,
		20.95293,
		'',
		'Vitaz-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vitaz.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pochabany',
		'Slovensko',
		48.770833,
		18.239167,
		'',
		'Pochabany-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pochabany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Terchová',
		'Slovensko',
		49.2575,
		19.03111111,
		'',
		'Terchova-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/terchova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Potônske Lúky',
		'Slovensko',
		48.0931,
		17.5897,
		'Patonyr%C3%A9t-c%C3%ADmer.jpg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/potonske-luky.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Podkonice',
		'Slovensko',
		48.8,
		19.25,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Kazimír',
		'Slovensko',
		48.939444444,
		21.680833333,
		'',
		'Vysny%20kazimir-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-kazimir.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Olšava',
		'Slovensko',
		49.143611111,
		21.6325,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sopkovce',
		'Slovensko',
		49.015,
		21.8678,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Plachtince',
		'Slovensko',
		48.238611111,
		19.283055555,
		'',
		'Unin-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kubáňovo',
		'Slovensko',
		48.058333333,
		18.81,
		'',
		'Kubanovo-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kubanovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Rakovec nad Ondavou',
		'Slovensko',
		48.76666667,
		21.78333333,
		'',
		'Rakovec%20nad%20ondavou-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Oravská Lesná',
		'Slovensko',
		49.368888888,
		19.183611111,
		'Coat%20of%20Arms%20of%20Oravsk%C3%A1%20Lesn%C3%A1.svg',
		'Oravska%20lesna-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oravska-lesna.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Gánovce',
		'Slovensko',
		49.031944444,
		20.323611111,
		'',
		'Ganovce-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Lovce',
		'Slovensko',
		48.06388889,
		18.33722222,
		'Velke%20Lovce%20erb.gif',
		'Velke%20lovce-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-lovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rudná',
		'Slovensko',
		48.65,
		20.5,
		'',
		'Rudna-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Lipník',
		'Slovensko',
		49.375,
		20.497222222,
		'',
		'Velky%20lipnik-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-lipnik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Močiar',
		'Slovensko',
		48.541667,
		18.945833,
		'',
		'Mociar-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Moravany nad Váhom',
		'Slovensko',
		48.60277778,
		17.86388889,
		'',
		'Moravany%20nad%20vahom-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/moravany-nad-vahom.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Tekovské Nemce',
		'Slovensko',
		48.35583333,
		18.52722222,
		'',
		'Tekovske%20nemce-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tekovske-nemce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Valentovce',
		'Slovensko',
		49.177961111,
		21.952241666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ostrá Lúka',
		'Slovensko',
		48.54444444,
		19.05277778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ostra-luka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dedinka',
		'Slovensko',
		48.064722,
		18.421667,
		'',
		'Dedinka-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Podskalie',
		'Slovensko',
		49.044444,
		18.454167,
		'',
		'Podskalie-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podskalie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Lánec',
		'Slovensko',
		48.536944444,
		21.109166666,
		'',
		'Nizny%20lanec-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-lanec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Rakytník',
		'Slovensko',
		48.391667,
		20.175,
		'',
		'Rakytnik-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Zlievce',
		'Slovensko',
		48.180277777,
		19.447222222,
		'',
		'Male%20zlievce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mašková',
		'Slovensko',
		48.333611111,
		19.563611111,
		'',
		'Maskova-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/maskova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Krupá',
		'Slovensko',
		48.482782,
		17.5513543,
		'',
		'Dolna%20krupa-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-krupa.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hrnčiarska Ves',
		'Slovensko',
		48.42777778,
		19.85833333,
		'',
		'Hrnciarska%20ves-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Koš',
		'Slovensko',
		48.745,
		18.57888889,
		'',
		'Kos-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Mirošov',
		'Slovensko',
		49.355833333,
		21.474444444,
		'',
		'Nizny%20mirosov-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-mirosov.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kráľová pri Senci',
		'Slovensko',
		48.19388889,
		17.44944444,
		'',
		'Kralova%20pri%20senci-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kočín-Lančár',
		'Slovensko',
		48.59916667,
		17.65972222,
		'',
		'Kocin%20lancar-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kocin-lancar.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tvarožná',
		'Slovensko',
		49.08555556,
		20.47583333,
		'',
		'Tvarozna-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tvarozna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lomnička',
		'Slovensko',
		49.24944444,
		20.56944444,
		'',
		'Lomnicka-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lipovany',
		'Slovensko',
		48.220833,
		19.708333,
		'',
		'Lipovany-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Saliby',
		'Slovensko',
		48.1,
		17.783333333,
		'',
		'Dolne%20saliby-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-saliby.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nižná Voľa',
		'Slovensko',
		49.2225,
		21.3725,
		'Coat%20of%20Arms%20of%20Ni%C5%BEn%C3%A1%20Vo%C4%BEa.svg',
		'Nizna%20vola-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizna-vola.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Trhovište',
		'Slovensko',
		48.440277777,
		17.890277777,
		'',
		'Dolne%20trhoviste-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Koňuš',
		'Slovensko',
		48.775555555,
		22.266666666,
		'',
		'Konus-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Zelenice',
		'Slovensko',
		48.38333333,
		17.75,
		'',
		'Dolne%20zelenice-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-zelenice.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Baďan',
		'Slovensko',
		48.33027778,
		18.84138889,
		'',
		'Badan-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/badan.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Telgárt',
		'Slovensko',
		48.851944444,
		20.188611111,
		'',
		'Telgart-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/telgart.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kováčovce',
		'Slovensko',
		48.09444444,
		19.45833333,
		'',
		'Kovacovce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lošonec',
		'Slovensko',
		48.483333,
		17.397222,
		'Erb%20Lo%C5%A1onec.jpg',
		'Losonec-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/losonec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Slatinka nad Bebravou',
		'Slovensko',
		48.8427,
		18.2419,
		'',
		'Slatinka%20nad%20bebravou-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slatinka-nad-bebravou.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dubovica',
		'Slovensko',
		49.135,
		20.9525,
		'',
		'Dubovica-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stratená',
		'Slovensko',
		48.866666666,
		20.35,
		'',
		'Stratena-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenská Kajňa',
		'Slovensko',
		48.9652,
		21.6994,
		'',
		'Slovenska%20kajna-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slovenska-kajna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Lopašov',
		'Slovensko',
		48.57694444,
		17.64305556,
		'',
		'Dolny%20lopasov-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-lopasov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Hrušov',
		'Slovensko',
		48.806666666,
		21.772777777,
		'',
		'Nizny%20hrusov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-hrusov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Suché',
		'Slovensko',
		48.766667,
		21.8375,
		'',
		'Suche-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/suche.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Ždaňa',
		'Slovensko',
		48.545147222,
		18.762913888,
		'',
		'Dolna%20zdana-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nemčice',
		'Slovensko',
		48.55,
		18.122222,
		'',
		'Nemcice-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Drňa',
		'Slovensko',
		48.2629,
		20.1155,
		'',
		'Drna-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Lovčice',
		'Slovensko',
		48.366666666,
		17.676666666,
		'',
		'Dolne%20lovcice-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižné Repaše',
		'Slovensko',
		49.086666666,
		20.703611111,
		'',
		'Nizne%20repase-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čab',
		'Slovensko',
		48.405,
		17.98166667,
		'',
		'Cab-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cab.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Semerovce',
		'Slovensko',
		48.116666666,
		18.85,
		'',
		'Dolne%20semerovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-semerovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Záriečie',
		'Slovensko',
		49.1783,
		18.2509,
		'',
		'Zariecie-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krčava',
		'Slovensko',
		48.678611111,
		22.248888888,
		'',
		'Krcava-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krcava.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sušany',
		'Slovensko',
		48.411944444,
		19.890277777,
		'',
		'Susany-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/susany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Suchá Dolina',
		'Slovensko',
		48.915277777,
		21.144722222,
		'',
		'Sucha%20dolina-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sucha-dolina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Srnie',
		'Slovensko',
		48.798333333,
		17.821388888,
		'',
		'Dolne%20srnie-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-srnie.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Lehota',
		'Slovensko',
		48.835,
		19.505833333,
		'',
		'Dolna%20lehota-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-lehota.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pataš',
		'Slovensko',
		47.876388888,
		17.653611111,
		'',
		'Patas-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/patas.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kociha',
		'Slovensko',
		48.478889,
		19.944444,
		'',
		'Kociha-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kociha.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Polianka',
		'Slovensko',
		49.287222222,
		21.621388888,
		'',
		'Nova%20polianka-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hažín',
		'Slovensko',
		48.75083333,
		22.01944444,
		'',
		'Hazin-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hazin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vítkovce',
		'Slovensko',
		48.927778,
		20.720833,
		'',
		'Vitkovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vitkovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Pial',
		'Slovensko',
		48.1314,
		18.462,
		'',
		'Dolny%20pial-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-pial.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Nižné Ladičkovce',
		'Slovensko',
		49.0212,
		21.9033,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizne-ladickovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Tižina',
		'Slovensko',
		49.214722222,
		18.916111111,
		'',
		'Dolna%20tizina-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Terany',
		'Slovensko',
		48.1833,
		18.9,
		'',
		'Terany-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/terany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Tvarožec',
		'Slovensko',
		49.3625,
		21.186111111,
		'',
		'Nizny%20tvarozec-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stročín',
		'Slovensko',
		49.265,
		21.59638889,
		'Coat%20of%20arms%20of%20Stro%C4%8D%C3%ADn.png',
		'Strocin-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/strocin.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Plachtince',
		'Slovensko',
		48.200555555,
		19.306111111,
		'',
		'Dolne%20plachtince-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kamenné Kosihy',
		'Slovensko',
		48.143333333,
		19.195,
		'',
		'Kamenne%20kosihy-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chocholná-Velčice',
		'Slovensko',
		48.86777778,
		17.94472222,
		'',
		'Chocholna%20velcice-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chocholna-velcice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lúky',
		'Slovensko',
		49.191666666,
		18.223333333,
		'L%C3%BAky.jpg',
		'Luky-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Báhoň',
		'Slovensko',
		48.30416667,
		17.44805556,
		'',
		'Bahon-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kečovo',
		'Slovensko',
		48.492778,
		20.483333,
		'',
		'Kecovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Streda',
		'Slovensko',
		48.26972222,
		17.75138889,
		'',
		'Dolna%20streda-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-streda.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Stankovce',
		'Slovensko',
		48.763889,
		21.658333,
		'Erb%20Stankovce.svg',
		'Stankovce-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stankovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Turňa nad Bodvou',
		'Slovensko',
		48.60055556,
		20.87805556,
		'',
		'Turna%20nad%20bodvou-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turna-nad-bodvou.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Strehová',
		'Slovensko',
		48.25027778,
		19.48833333,
		'Erb%20dolna%20strehova.png',
		'Dolna%20strehova-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-strehova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Leváre',
		'Slovensko',
		48.50305556,
		16.96972222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-levare.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Krtíš',
		'Slovensko',
		48.215,
		19.338055555,
		'Coat%20of%20Arms%20of%20Ve%C4%BEk%C3%BD%20Krt%C3%AD%C5%A1.svg',
		'Velky%20krtis-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/velky-krtis.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ladomirová',
		'Slovensko',
		49.329444444,
		21.624722222,
		'Ladomirova%20erb.jpg',
		'Ladomirova-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ladomirova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Breznica',
		'Slovensko',
		49.0809,
		18.2617,
		'',
		'Dolna%20breznica-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-breznica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Turček',
		'Slovensko',
		48.758333333,
		18.911111111,
		'',
		'Turcek-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turcek.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Chropov',
		'Slovensko',
		48.772222,
		17.316667,
		'',
		'Chropov-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chropov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Skálnik',
		'Slovensko',
		48.4538,
		19.9688,
		'',
		'Nizny%20skalnik-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kružlov',
		'Slovensko',
		49.304167,
		21.133333,
		'',
		'Kruzlov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Naštice',
		'Slovensko',
		48.692777777,
		18.249166666,
		'',
		'Dolne%20nastice-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolne-nastice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bzovská Lehôtka',
		'Slovensko',
		48.41666667,
		19.13333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bzovska-lehotka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tvrdošovce',
		'Slovensko',
		48.1,
		18.06666667,
		'',
		'Tvrdosovce-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ožďany',
		'Slovensko',
		48.3775,
		19.895,
		'',
		'Ozdany-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Trnávka',
		'Slovensko',
		48.561388888,
		18.789722222,
		'',
		'Dolna%20trnavka-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hnojné',
		'Slovensko',
		48.778333,
		22.069722,
		'',
		'Hnojne-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hnojne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dolné Kočkovce',
		'Slovensko',
		49.09333333,
		18.32555556,
		'',
		'Dolne%20kockovce-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Kalník',
		'Slovensko',
		49.040833333,
		18.963055555,
		'',
		'Dolny%20kalnik-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-kalnik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lehnice',
		'Slovensko',
		48.052777777,
		17.455555555,
		'',
		'Lehnice-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lehnice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hlboké nad Váhom',
		'Slovensko',
		49.211388888,
		18.593333333,
		'',
		'Hlboke%20nad%20vahom-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hlboke-nad-vahom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pavlovce',
		'Slovensko',
		48.3282,
		20.0804,
		'',
		'Pavlovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Košické Oľšany',
		'Slovensko',
		48.731666666,
		21.343055555,
		'Coat%20of%20Arms%20of%20Ko%C5%A1ick%C3%A9%20O%C4%BE%C5%A1any.svg',
		'Kosicke%20olsany-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosicke-olsany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Borčany',
		'Slovensko',
		48.65805556,
		18.21916667,
		'',
		'Borcany-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/borcany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tepličky',
		'Slovensko',
		48.465833,
		17.852778,
		'',
		'Teplicky-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/teplicky.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kozárovce',
		'Slovensko',
		48.316666666,
		18.533333333,
		'Kozarovce%20erb.svg',
		'Kozarovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kozarovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Krtovce',
		'Slovensko',
		48.540833,
		18.0125,
		'',
		'Krtovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Orlík',
		'Slovensko',
		49.335833333,
		21.525277777,
		'Nizny%20Orlik%20erb.jpg',
		'Nizny%20orlik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-orlik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zlaté',
		'Slovensko',
		49.343888888,
		21.201388888,
		'',
		'Zlate-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zlate.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jelšovce',
		'Slovensko',
		48.384444,
		18.059167,
		'Jelsovce.jpg',
		'Jelsovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Vadičov',
		'Slovensko',
		49.2699,
		18.8457,
		'',
		'Dolny%20vadicov-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-vadicov.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Slavkov',
		'Slovensko',
		49.1,
		20.85,
		'',
		'Nizny%20slavkov-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-slavkov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vranov nad Topľou',
		'Slovensko',
		48.880555555,
		21.673055555,
		'Coat%20of%20Arms%20of%20Vranov%20nad%20Top%C4%BEou.svg',
		'Vranov%20nad%20toplou-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/vranov-nad-toplou.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Šípkové',
		'Slovensko',
		48.65333333,
		17.71722222,
		'',
		'Sipkove-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sipkove.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pernek',
		'Slovensko',
		48.36777778,
		17.14666667,
		'',
		'Pernek-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pernek.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vrícko',
		'Slovensko',
		48.969444444,
		18.705833333,
		'',
		'Vricko-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lukov',
		'Slovensko',
		49.29166667,
		21.08055556,
		'',
		'Lukov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lukov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Plaveč',
		'Slovensko',
		49.26388889,
		20.84166667,
		'',
		'Plavec-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plavec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Igram',
		'Slovensko',
		48.285,
		17.4625,
		'',
		'Igram-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/igram.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Poniky',
		'Slovensko',
		48.70972222,
		19.29027778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/poniky.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Haligovce',
		'Slovensko',
		49.35916667,
		20.44722222,
		'',
		'Haligovce-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/haligovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Gortva',
		'Slovensko',
		48.295833,
		20.025,
		'',
		'Gortva-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ruská Bystrá',
		'Slovensko',
		48.856666666,
		22.3,
		'',
		'Ruska%20bystra-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sukov',
		'Slovensko',
		49.21777778,
		21.87416667,
		'Sukov.wappen.png',
		'Sukov-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sukov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vydrník',
		'Slovensko',
		49.001111111,
		20.404166666,
		'',
		'Vydrnik-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vydrnik.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Klokočov',
		'Slovensko',
		49.4518,
		18.5711,
		'',
		'Klokocov-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klokocov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Mlynčeky',
		'Slovensko',
		49.1691,
		20.38285,
		'',
		'Mlynceky-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mlynceky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenský Grob',
		'Slovensko',
		48.255833333,
		17.274722222,
		'',
		'Slovensky%20grob-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sobotište',
		'Slovensko',
		48.731388888,
		17.405833333,
		'',
		'Sobotiste-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sobotiste.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kmeťovo',
		'Slovensko',
		48.166667,
		18.277222,
		'',
		'Kmetovo-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kmetovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Stakčín',
		'Slovensko',
		49.001388888,
		22.23,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Rovné',
		'Slovensko',
		49.2911,
		18.5833,
		'',
		'Velke%20rovne-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-rovne.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bystré',
		'Slovensko',
		49.008333,
		21.541667,
		'',
		'Bystre-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bystre.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hostice',
		'Slovensko',
		48.2384,
		20.0659,
		'',
		'Hostice-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hostice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ďurďoš',
		'Slovensko',
		49.048333,
		21.523611,
		'',
		'Durdos-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/durdos.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lozorno',
		'Slovensko',
		48.334444444,
		17.041666666,
		'Coat%20of%20arms%20of%20Lozorno.svg',
		'Lozorno-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lozorno.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Kýr',
		'Slovensko',
		48.175,
		18.16111111,
		'Coa%20Slovakia%20Town%20Nyitranagyk%C3%A9r.svg',
		'Velky%20kyr-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-kyr.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ilija',
		'Slovensko',
		48.4196364,
		18.9006217,
		'ErbIlije.JPG',
		'Ilija-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Oravské Veselé',
		'Slovensko',
		49.461,
		19.384,
		'Oravsk%C3%A9%20Vesel%C3%A9%20Wappen.png',
		'Oravske%20vesele-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oravske-vesele.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Teplička nad Váhom',
		'Slovensko',
		49.22388889,
		18.79916667,
		'',
		'Teplicka%20nad%20vahom-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/teplicka-nad-vahom.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Novoť',
		'Slovensko',
		49.428333333,
		19.263888888,
		'',
		'Novot-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/novot.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kúty',
		'Slovensko',
		48.658888888,
		17.019444444,
		'',
		'Kuty-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kuty.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hostišovce',
		'Slovensko',
		48.497778,
		20.116667,
		'',
		'Hostisovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hostisovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Gerlachov',
		'Slovensko',
		49.0983,
		20.2065,
		'Coat%20of%20Arms%20of%20Gerlachov.svg',
		'Gerlachov-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gerlachov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Makov',
		'Slovensko',
		49.370555555,
		18.479722222,
		'',
		'Makov-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/makov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Viničné',
		'Slovensko',
		48.27166667,
		17.30083333,
		'',
		'Vinicne-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lemešany',
		'Slovensko',
		48.851388888,
		21.271666666,
		'',
		'Lemesany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vysoká pri Morave',
		'Slovensko',
		48.33,
		16.912222222,
		'SVK%20Vysokam%20COA.jpg',
		'Vysoka%20pri%20morave-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysoka-pri-morave.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Necpaly',
		'Slovensko',
		48.985616666,
		18.967583333,
		'Coat%20of%20Arms%20of%20Necpaly.svg',
		'Necpaly-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/necpaly.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vlky',
		'Slovensko',
		48.15833333,
		17.3675,
		'',
		'Vlky-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vlky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Krivá',
		'Slovensko',
		49.282947777,
		19.478725,
		'Coat%20of%20Arms%20of%20Kriv%C3%A1.svg',
		'Kriva-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kriva.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vojtovce',
		'Slovensko',
		49.205277777,
		21.693055555,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Girovce',
		'Slovensko',
		49.013056,
		21.760556,
		'',
		'Girovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenské Pravno',
		'Slovensko',
		48.9089,
		18.7593,
		'Coat%20of%20Arms%20of%20Slovensk%C3%A9%20Pravno.svg',
		'Slovenske%20pravno-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slovenske-pravno.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Povina',
		'Slovensko',
		49.310278,
		18.812222,
		'',
		'Povina-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/povina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kraľovany',
		'Slovensko',
		49.1514,
		19.1272,
		'',
		'Kralovany-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kralovany.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Svinia',
		'Slovensko',
		49.00833333,
		21.12222222,
		'',
		'Svinia-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svinia.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Husiná',
		'Slovensko',
		48.340556,
		19.876944,
		'',
		'Husina-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/husina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bohdanovce',
		'Slovensko',
		48.656389,
		21.401111,
		'',
		'Bohdanovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bohdanovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hrkovce',
		'Slovensko',
		48.083333333,
		18.916666666,
		'',
		'Hrkovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabušice',
		'Slovensko',
		48.975767,
		20.408635,
		'',
		'Hrabusice-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrabusice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenská Ves',
		'Slovensko',
		49.225,
		20.425,
		'',
		'Slovenska%20ves-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slovenska-ves.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Huncovce',
		'Slovensko',
		49.11666667,
		20.38333333,
		'',
		'Huncovce-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/huncovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Teplá',
		'Slovensko',
		49.101577777,
		19.409086111,
		'',
		'Liptovska%20tepla-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovska-tepla.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Jablonec',
		'Slovensko',
		48.332777777,
		17.448888888,
		'',
		'Jablonec-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jablonec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Holice',
		'Slovensko',
		47.996944444,
		17.483611111,
		'',
		'Holice-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/holice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Príkra',
		'Slovensko',
		49.361666666,
		21.739444444,
		'',
		'Prikra-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prikra.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hudcovce',
		'Slovensko',
		48.9075,
		21.79055556,
		'Coat%20of%20arms%20of%20Hudcovce.png',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hudcovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lehôtka',
		'Slovensko',
		48.339722,
		19.542222,
		'',
		'Lehotka-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Slavkov',
		'Slovensko',
		49.13611111,
		20.38888889,
		'',
		'Maly%20slavkov-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/maly-slavkov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Istebné',
		'Slovensko',
		49.2118,
		19.2215,
		'',
		'Istebne-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/istebne.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Jelenec',
		'Slovensko',
		48.378611111,
		18.223611111,
		'',
		'Jelenec-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jelenec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Gregorova Vieska',
		'Slovensko',
		48.385555555,
		19.5825,
		'',
		'Gregorova%20vieska-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gregorova-vieska.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Lomnica',
		'Slovensko',
		49.111388888,
		20.360555555,
		'',
		'Velka%20lomnica-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Giglovce',
		'Slovensko',
		49,
		21.730556,
		'',
		'Giglovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Suchá Hora',
		'Slovensko',
		49.36555556,
		19.78944444,
		'',
		'Sucha%20hora-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sucha-hora.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hrlica',
		'Slovensko',
		48.628333,
		20.050556,
		'',
		'Hrlica-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kostoľany pod Tribečom',
		'Slovensko',
		48.41527778,
		18.24583333,
		'',
		'Kostolany%20pod%20tribecom-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Močenok',
		'Slovensko',
		48.23333333,
		17.93333333,
		'',
		'Mocenok-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hriadky',
		'Slovensko',
		48.7,
		21.706667,
		'',
		'Hriadky-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hriadky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Smolenice',
		'Slovensko',
		48.506169444,
		17.430402777,
		'Smolenice%201071%202616.jpg',
		'Smolenice-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/smolenice.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ďurďové',
		'Slovensko',
		49.028056,
		18.497778,
		'',
		'Durdove-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerská Ves',
		'Slovensko',
		48.48305556,
		20.27333333,
		'',
		'Gemerska%20ves-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gemerska-ves.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lekárovce',
		'Slovensko',
		48.602777777,
		22.155277777,
		'Coat%20of%20arms%20of%20Lek%C3%A1rovce.png',
		'Lekarovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lekarovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Halič',
		'Slovensko',
		48.366666666,
		19.571666666,
		'',
		'Stara%20halic-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Láb',
		'Slovensko',
		48.36555556,
		16.9725,
		'',
		'Lab-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Turany',
		'Slovensko',
		49.116666666,
		19.033333333,
		'Coat%20of%20Arms%20of%20Turany.svg',
		'Turany-martin-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/turany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lupoč',
		'Slovensko',
		48.36,
		19.541111,
		'',
		'Lupoc-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lupoc.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Medzibrod',
		'Slovensko',
		48.79444444,
		19.35805556,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/medzibrod.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Cerová',
		'Slovensko',
		48.58666667,
		17.38055556,
		'',
		'Cerova-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cerova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Figa',
		'Slovensko',
		48.396666666,
		20.252777777,
		'',
		'Figa-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Turčianske Jaseno',
		'Slovensko',
		49.024772222,
		18.993394444,
		'',
		'Turcianske%20jaseno-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Turany nad Ondavou',
		'Slovensko',
		49.100833333,
		21.653611111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Klin',
		'Slovensko',
		49.440277777,
		19.483333333,
		'',
		'Klin-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klin.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kuchyňa',
		'Slovensko',
		48.40694444,
		17.15555556,
		'',
		'Kuchyna-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kuchyna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hrubá Borša',
		'Slovensko',
		48.18055556,
		17.48194444,
		'',
		'Hruba%20borsa-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Radvaň nad Laborcom',
		'Slovensko',
		49.1304,
		21.9268,
		'Erb%20Radvan%20nad%20Laborcom.jpg',
		'Radvan%20nad%20laborcom-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radvan-nad-laborcom.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Cífer',
		'Slovensko',
		48.31555556,
		17.495,
		'SVK%20Cifer%20COA.jpg',
		'Cifer-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cifer.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Spišské Bystré',
		'Slovensko',
		48.9925,
		20.24277778,
		'',
		'Spisske%20bystre-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spisske-bystre.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Miňovce',
		'Slovensko',
		49.133333333,
		21.65,
		'Coat%20of%20arms%20of%20Mi%C5%88ovce.png',
		'Minovce-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/minovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hatalov',
		'Slovensko',
		48.66,
		21.8875,
		'',
		'Hatalov-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Litmanová',
		'Slovensko',
		49.37,
		20.622222222,
		'',
		'Litmanova-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/litmanova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vernár',
		'Slovensko',
		48.917777777,
		20.270277777,
		'SVK%20Vern%C3%A1r%20COA.png',
		'Vernar-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vernar.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hozelec',
		'Slovensko',
		49.03277778,
		20.34527778,
		'',
		'Hozelec-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hozelec.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hrochoť',
		'Slovensko',
		48.6554,
		19.3123,
		'Erb%20small.jpg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrochot.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Stráne pod Tatrami',
		'Slovensko',
		49.15833333,
		20.36944444,
		'',
		'Strane%20pod%20tatrami-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/strane-pod-tatrami.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Inovce',
		'Slovensko',
		48.82333333,
		22.3575,
		'',
		'Inovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/inovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ďurková',
		'Slovensko',
		49.24,
		20.870278,
		'',
		'Durkova-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/durkova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hruštín',
		'Slovensko',
		49.324722222,
		19.349444444,
		'',
		'Hrustin-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrustin.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabovec nad Laborcom',
		'Slovensko',
		49.095,
		21.939166666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrabovec-nad-laborcom.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jánovce',
		'Slovensko',
		49.0175,
		20.43,
		'',
		'Janovce-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/janovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jasenovo',
		'Slovensko',
		48.878611111,
		18.724444444,
		'',
		'Jasenovo-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Partizánska Ľupča',
		'Slovensko',
		49.065,
		19.436388888,
		'Coat%20of%20Arms%20of%20Partiz%C3%A1nska%20%C4%BDup%C4%8Da.svg',
		'Partizanska%20lupca-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/partizanska-lupca.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Repejov',
		'Slovensko',
		49.2007,
		21.8208,
		'',
		'Repejov-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trebostovo',
		'Slovensko',
		49.0247,
		18.8613,
		'',
		'Trebostovo-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trebostovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Važec',
		'Slovensko',
		49.059166666,
		19.98,
		'Coat%20of%20Arms%20of%20Va%C5%BEec.svg',
		'Vazec-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vazec.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Limbach',
		'Slovensko',
		48.288888888,
		17.221944444,
		'',
		'Limbach-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/limbach.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kurimka',
		'Slovensko',
		49.319444,
		21.4375,
		'',
		'Kurimka-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kurimka.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pribylina',
		'Slovensko',
		49.1,
		19.8,
		'',
		'Pribylina-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pribylina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kapušany',
		'Slovensko',
		49.04361111,
		21.33333333,
		'',
		'Kapusany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kapusany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horňa',
		'Slovensko',
		48.7575,
		22.200277777,
		'',
		'Horna-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Domaša',
		'Slovensko',
		48.96972222,
		21.71111111,
		'Coat%20of%20arms%20of%20Mal%C3%A1%20Doma%C5%A1a.png',
		'Mala%20domasa-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mala-domasa.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Predmier',
		'Slovensko',
		49.198644444,
		18.531875,
		'',
		'Predmier-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Svetlice',
		'Slovensko',
		49.1706,
		22.0405,
		'',
		'Svetlice-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svetlice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kalná Roztoka',
		'Slovensko',
		48.967777777,
		22.314444444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Michajlov',
		'Slovensko',
		48.91,
		22.347222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/michajlov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Žakovce',
		'Slovensko',
		49.08333333,
		20.4,
		'',
		'Zakovce-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krišľovce',
		'Slovensko',
		49.138888888,
		21.7225,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lukáčovce',
		'Slovensko',
		48.395,
		17.93916667,
		'',
		'Lukacovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lukacovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Koromľa',
		'Slovensko',
		48.71527778,
		22.29166667,
		'',
		'Koromla-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Červená Voda',
		'Slovensko',
		49.145083333,
		21.089472222,
		'',
		'Cervena%20voda-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sklené',
		'Slovensko',
		48.783333333,
		18.816666666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Soboš',
		'Slovensko',
		49.145833,
		21.55,
		'Erb%20obce%20Sobos.jpg',
		'Sobos-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pusté Pole',
		'Slovensko',
		49.216666666,
		20.902222222,
		'',
		'Puste%20pole-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vavrinec',
		'Slovensko',
		49.04888889,
		21.59666667,
		'',
		'Vavrinec-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krajná Porúbka',
		'Slovensko',
		49.414166666,
		21.6475,
		'',
		'Krajna%20porubka-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rokytovce',
		'Slovensko',
		49.263943055,
		21.876813611,
		'',
		'Rokytovce-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rokytovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kuková',
		'Slovensko',
		49.109722,
		21.454167,
		'Kukova%20erb.jpg',
		'Kukova-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kukova.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Gemer',
		'Slovensko',
		48.449444444,
		20.315555555,
		'',
		'Gemer-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gemer.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hôrka',
		'Slovensko',
		49.0190917,
		20.3905411,
		'',
		'Horka-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kolárovice',
		'Slovensko',
		49.272936111,
		18.532783333,
		'',
		'Kolarovice-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kolarovice.svg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lisková',
		'Slovensko',
		49.088055555,
		19.351388888,
		'',
		'Liskova-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liskova.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krušetnica',
		'Slovensko',
		49.376388888,
		19.340833333,
		'',
		'Krusetnica-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krusetnica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Brežany',
		'Slovensko',
		48.979444444,
		21.108611111,
		'',
		'Brezany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brezany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kalnište',
		'Slovensko',
		49.129166666,
		21.485833333,
		'Kalni%C5%A1te%20erb.jpg',
		'Kalniste-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalniste.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kurima',
		'Slovensko',
		49.22694444,
		21.45416667,
		'Coat%20of%20Arms%20of%20Kurima.svg',
		'Kurima-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kurima.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hostovice',
		'Slovensko',
		49.116667,
		22.144167,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Turčianska Štiavnička',
		'Slovensko',
		49.08277778,
		19.02333333,
		'SK%20Tur%C4%8Dianska%20%C5%A0tiavni%C4%8Dka%20Erb.svg',
		'Turcianska%20stiavnicka-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turcianska-stiavnicka.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kalinov',
		'Slovensko',
		49.315833,
		21.922222,
		'',
		'Kalinov-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Parihuzovce',
		'Slovensko',
		49.110556,
		22.192778,
		'',
		'Parihuzovce-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ivančiná',
		'Slovensko',
		48.9114,
		18.8111,
		'',
		'Ivancina-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ivancina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Oravský Podzámok',
		'Slovensko',
		49.262369444,
		19.367413888,
		'Coat%20of%20Arms%20of%20Oravsk%C3%BD%20Podz%C3%A1mok.svg',
		'Oravsky%20podzamok-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oravsky-podzamok.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kálnica',
		'Slovensko',
		48.76277778,
		17.93111111,
		'Coat%20of%20Arms%20of%20K%C3%A1lnica.svg',
		'Kalnica-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalnica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kechnec',
		'Slovensko',
		48.55416667,
		21.25972222,
		'',
		'Kechnec-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kordíky',
		'Slovensko',
		48.772222,
		19.022222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sučany',
		'Slovensko',
		49.1,
		18.991666666,
		'Coat%20of%20Arms%20of%20Su%C4%8Dany.svg',
		'Sucany-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sucany.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Okrúhle',
		'Slovensko',
		49.183333,
		21.551389,
		'Okr%C3%BAhle%20erb.jpg',
		'Okruhle-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/okruhle.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dubinné',
		'Slovensko',
		49.244444,
		21.438889,
		'',
		'Dubinne-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubinne.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Sklabiná',
		'Slovensko',
		48.16,
		19.357777777,
		'',
		'Sklabina-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sklabina.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Malatiná',
		'Slovensko',
		49.1867,
		19.4313,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jakušovce',
		'Slovensko',
		49.156666666,
		21.75,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Slavkov',
		'Slovensko',
		49.0958,
		20.2795,
		'Ve%C4%BEk%C3%BD%20Slavkov%20-%20erb.jpg',
		'Velky%20slavkov-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-slavkov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zbudská Belá',
		'Slovensko',
		49.1509,
		21.9417,
		'',
		'Zbudska%20bela-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zbudska-bela.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Poľana',
		'Slovensko',
		49.2814,
		21.8236,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kendice',
		'Slovensko',
		48.925,
		21.241666666,
		'',
		'Kendice-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kendice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Príslop',
		'Slovensko',
		49.038889,
		22.325833,
		'',
		'Prislop-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Modrovka',
		'Slovensko',
		48.64888889,
		17.88194444,
		'',
		'Modrovka-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/modrovka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Liesek',
		'Slovensko',
		49.36111111,
		19.675,
		'',
		'Liesek-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hradisko',
		'Slovensko',
		49.056944,
		20.522222,
		'',
		'Hradisko-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Cinobaňa',
		'Slovensko',
		48.446944444,
		19.648611111,
		'',
		'Cinobana-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cinobana.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Oščadnica',
		'Slovensko',
		49.4375,
		18.8857,
		'',
		'Oscadnica-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oscadnica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kátov',
		'Slovensko',
		48.8325,
		17.16972222,
		'',
		'Katov-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/katov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lietavská Lúčka',
		'Slovensko',
		49.17527778,
		18.72222222,
		'',
		'Lietavska%20lucka-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Výborná',
		'Slovensko',
		49.23388889,
		20.39694444,
		'',
		'Vyborna-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vyborna.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Reľov',
		'Slovensko',
		49.29694444,
		20.37944444,
		'',
		'Relov-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jenkovce',
		'Slovensko',
		48.654167,
		22.208611,
		'',
		'Jenkovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jenkovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vígľaš',
		'Slovensko',
		48.555555555,
		19.294722222,
		'Coat%20of%20Arms%20of%20Viglas.svg',
		'Viglas-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/viglas.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lomná',
		'Slovensko',
		49.3619,
		19.3035,
		'',
		'Lomna-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lomna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Brestov nad Laborcom',
		'Slovensko',
		49.111666666,
		21.938611111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ondavka',
		'Slovensko',
		49.436388888,
		21.338611111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stuľany',
		'Slovensko',
		49.141667,
		21.405556,
		'',
		'Stulany-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stulany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Janovík',
		'Slovensko',
		48.8361,
		21.2857,
		'',
		'Janovik-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jacovce',
		'Slovensko',
		48.59305556,
		18.13388889,
		'JacovceErb.gif',
		'Jacovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jacovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Čepčín',
		'Slovensko',
		48.9028,
		18.8402,
		'',
		'Maly%20cepcin-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Maršová-Rašov',
		'Slovensko',
		49.1807,
		18.5138,
		'',
		'Marsova-rasov-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/marsova-rasov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Abranovce',
		'Slovensko',
		48.934166666,
		21.341944444,
		'',
		'Abranovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Papín',
		'Slovensko',
		49.09444444,
		22.05833333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/papin.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jarovnice',
		'Slovensko',
		49.05,
		21.06666667,
		'',
		'Jarovnice-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Brusnica',
		'Slovensko',
		49.153611111,
		21.700555555,
		'',
		'Brusnica-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/brusnica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Priekopa',
		'Slovensko',
		48.75,
		22.271389,
		'',
		'Priekopa-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/priekopa.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kolačkov',
		'Slovensko',
		49.261944,
		20.628611,
		'',
		'Kolackov-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kolackov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dedina Mládeže',
		'Slovensko',
		47.95,
		18,
		'',
		'Dedina%20mladeze-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dedina-mladeze.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dulova Ves',
		'Slovensko',
		48.952777777,
		21.305555555,
		'',
		'Dulova%20ves-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Franková',
		'Slovensko',
		49.31666667,
		20.3,
		'',
		'Mala%20frankova-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kristy',
		'Slovensko',
		48.683333,
		22.189444,
		'',
		'Kristy-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kristy.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kríže',
		'Slovensko',
		49.241667,
		21.15,
		'',
		'Krize-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krize.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jalová',
		'Slovensko',
		49.038889,
		22.236667,
		'',
		'Jalova-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Košariská',
		'Slovensko',
		48.6775,
		17.59583333,
		'',
		'Kosariska-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gribov',
		'Slovensko',
		49.294722222,
		21.724166666,
		'Gribov%20erb.jpg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Východná',
		'Slovensko',
		49.058611111,
		19.889166666,
		'',
		'Vychodna-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vychodna.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Roztoky',
		'Slovensko',
		49.391667,
		21.491667,
		'',
		'Roztoky-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vojňany',
		'Slovensko',
		49.25,
		20.441666666,
		'',
		'Vojnany-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vojnany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Oľka',
		'Slovensko',
		49.153333333,
		21.844444444,
		'',
		'Olka-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/olka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kanianka',
		'Slovensko',
		48.81527778,
		18.58638889,
		'Coat%20of%20Arms%20of%20Kanianka.svg',
		'Kanianka-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kanianka.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Trhová Hradská',
		'Slovensko',
		47.991666666,
		17.75,
		'',
		'Trhova%20hradska-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trhova-hradska.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Torysky',
		'Slovensko',
		49.097222,
		20.675,
		'',
		'Torysky-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/torysky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Oľšavka',
		'Slovensko',
		49.292777777,
		21.686111111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jablonica',
		'Slovensko',
		48.60805556,
		17.42,
		'',
		'Jablonica-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jablonica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Chyžné',
		'Slovensko',
		48.66388889,
		20.20138889,
		'',
		'Chyzne-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chyzne.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Stebnícka Huta',
		'Slovensko',
		49.414722222,
		21.247222222,
		'',
		'Stebnicka%20huta-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stebnicka-huta.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Slovinky',
		'Slovensko',
		48.88,
		20.84333333,
		'',
		'Slovinky-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slovinky.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nimnica',
		'Slovensko',
		49.139166666,
		18.356666666,
		'',
		'Nimnica-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nimnica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hurbanova Ves',
		'Slovensko',
		48.15222222,
		17.43888889,
		'',
		'Hurbanova%20ves-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hurbanova-ves.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Obeckov',
		'Slovensko',
		48.171388888,
		19.333333333,
		'COA%20Obeckov.png',
		'Obeckov-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/obeckov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Mičakovce',
		'Slovensko',
		49.091667,
		21.516667,
		'Mi%C4%8Dakovce.jpg',
		'Micakovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/micakovce.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Šemetkovce',
		'Slovensko',
		49.311666666,
		21.663055555,
		'Semetkovce11.jpg',
		'Semetkovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/semetkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rudinka',
		'Slovensko',
		49.271944444,
		18.751111111,
		'',
		'Rudinka-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hýľov',
		'Slovensko',
		48.73,
		21.10388889,
		'',
		'Hylov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zubné',
		'Slovensko',
		49.045833,
		22.0625,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zubne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pata',
		'Slovensko',
		48.27361111,
		17.82722222,
		'',
		'Pata-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rastislavice',
		'Slovensko',
		48.138889,
		18.079167,
		'',
		'Rastislavice-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ladomerská Vieska',
		'Slovensko',
		48.575,
		18.875,
		'',
		'Ladomerska%20vieska-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Orlík',
		'Slovensko',
		49.343611111,
		21.502222222,
		'Vysny%20Orlik%20erb.JPG',
		'Vysny%20orlik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-orlik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dojč',
		'Slovensko',
		48.677778,
		17.253333,
		'',
		'Dojc-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dojc.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Jelšovec',
		'Slovensko',
		48.281944,
		19.600833,
		'',
		'Jelsovec-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jelsovec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Remetské Hámre',
		'Slovensko',
		48.84722222,
		22.18055556,
		'',
		'Remetske%20hamre-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/remetske-hamre.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Spišská Teplica',
		'Slovensko',
		49.04722222,
		20.25,
		'SVK%20Spi%C5%A1sk%C3%A1%20Teplica%20COA.png',
		'Spisska%20teplica-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spisska-teplica.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Svätoplukovo',
		'Slovensko',
		48.22888889,
		18.05388889,
		'',
		'Svatoplukovo-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mlynárovce',
		'Slovensko',
		49.25,
		21.530556,
		'Mlynarovce%20erb.JPG',
		'Mlynarovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Radoľa',
		'Slovensko',
		49.29083333,
		18.79444444,
		'',
		'Radola-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slizké',
		'Slovensko',
		48.5173,
		20.0878,
		'',
		'Slizke-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Polhora',
		'Slovensko',
		48.83222222,
		21.31555556,
		'',
		'Nova%20polhora-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-polhora.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ďurďošík',
		'Slovensko',
		48.741944,
		21.415278,
		'',
		'Durdosik-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/durdosik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Medveďov',
		'Slovensko',
		47.798611111,
		17.663611111,
		'',
		'Medvedov-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hronec',
		'Slovensko',
		48.7948,
		19.582,
		'Hronec.jpg',
		'Hronec-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hronec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Hrabovec',
		'Slovensko',
		49.088888888,
		21.687222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Maňa',
		'Slovensko',
		48.15333333,
		18.28888889,
		'',
		'Mana-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mana.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Oslany',
		'Slovensko',
		48.63027778,
		18.46944444,
		'Oslany.jpg',
		'Oslany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/oslany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ďurkovce',
		'Slovensko',
		48.138056,
		19.178333,
		'',
		'Durkovce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/durkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kameničná',
		'Slovensko',
		47.81666667,
		18.04166667,
		'',
		'Kamenicna-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Bašta',
		'Slovensko',
		48.172777777,
		19.943611111,
		'',
		'Nova%20basta-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-basta.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Litava',
		'Slovensko',
		48.298888888,
		19.179444444,
		'',
		'Litava-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sliepkovce',
		'Slovensko',
		48.673056,
		21.945556,
		'',
		'Sliepkovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sliepkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hrnčiarovce nad Parnou',
		'Slovensko',
		48.34222222,
		17.57,
		'',
		'Hrnciarovce%20nad%20parnou-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrnciarovce-nad-parnou.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Galovany',
		'Slovensko',
		49.07333333,
		19.53305556,
		'',
		'Galovany-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/galovany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lednica',
		'Slovensko',
		49.10861111,
		18.21444444,
		'',
		'Lednica-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lednica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Rudlov',
		'Slovensko',
		48.922778,
		21.571389,
		'',
		'Rudlov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rudlov.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Chotín',
		'Slovensko',
		47.805,
		18.230556,
		'Wappen%20Chotin%20Okres%20Komarno.jpg',
		'Chotin-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chotin.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Rešov',
		'Slovensko',
		49.2375,
		21.330556,
		'',
		'Resov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/resov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kšinná',
		'Slovensko',
		48.80833333,
		18.35,
		'',
		'Ksinna-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ksinna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Prša',
		'Slovensko',
		48.3,
		19.791667,
		'',
		'Prsa-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prsa.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Voderady',
		'Slovensko',
		48.27777778,
		17.55833333,
		'',
		'Voderady-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/voderady.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pašková',
		'Slovensko',
		48.6,
		20.38333333,
		'',
		'Paskova-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/paskova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Beňatina',
		'Slovensko',
		48.809166666,
		22.326388888,
		'',
		'Benatina-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/benatina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dulovo',
		'Slovensko',
		48.37388889,
		20.19,
		'',
		'Dulovo-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dulovo.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hronská Breznica',
		'Slovensko',
		48.568888888,
		18.9975,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hronska-breznica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Suché Brezovo',
		'Slovensko',
		48.308611111,
		19.358611111,
		'',
		'Suche%20brezovo-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Farná',
		'Slovensko',
		48.00583333,
		18.51138889,
		'',
		'Farna-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Svrbice',
		'Slovensko',
		48.522222,
		17.886111,
		'',
		'Svrbice-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gôtovany',
		'Slovensko',
		49.061389,
		19.503889,
		'',
		'Gotovany-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gotovany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hvozdnica',
		'Slovensko',
		49.21,
		18.489,
		'Coat%20of%20Arms%20of%20Hvozdnica.svg',
		'Hvozdnica-bytca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hvozdnica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Velušovce',
		'Slovensko',
		48.630556,
		18.1,
		'',
		'Velusovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ruský Hrabovec',
		'Slovensko',
		48.855,
		22.352222222,
		'',
		'Rusky%20hrabovec-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rusky-hrabovec.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Franková',
		'Slovensko',
		49.335833333,
		20.297777777,
		'',
		'Velka%20frankova-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Ves',
		'Slovensko',
		48.66611111,
		18.91416667,
		'',
		'Dolna%20ves-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ložín',
		'Slovensko',
		48.658333,
		21.836111,
		'',
		'Lozin-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lozin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Košťany nad Turcom',
		'Slovensko',
		49.028055555,
		18.905,
		'',
		'Kostany%20nad%20turcom-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kostany-nad-turcom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lietava',
		'Slovensko',
		49.16944444,
		18.67583333,
		'',
		'Lietava-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Výrava',
		'Slovensko',
		49.19444444,
		22.00277778,
		'',
		'Vyrava-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zalaba',
		'Slovensko',
		47.966666666,
		18.7,
		'',
		'Zalaba-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zalaba.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Príbelce',
		'Slovensko',
		48.195833,
		19.256944,
		'',
		'Pribelce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pribelce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Lefantovce',
		'Slovensko',
		48.4227,
		18.1414,
		'',
		'Horne%20lefantovce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sútor',
		'Slovensko',
		48.3517,
		20.122,
		'',
		'Sutor-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sutor.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Klížska Nemá',
		'Slovensko',
		47.7521,
		17.82,
		'',
		'Klizska%20nema-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klizska-nema.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krajné Čierno',
		'Slovensko',
		49.3499,
		21.6635,
		'',
		'Krajne%20cierno-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krajne-cierno.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tulčík',
		'Slovensko',
		49.088889,
		21.3125,
		'',
		'Tulcik-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hačava',
		'Slovensko',
		48.6675,
		20.83527778,
		'Coat%20of%20arms%20of%20Ha%C4%8Dava.png',
		'Hacava-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hacava.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Rozhanovce',
		'Slovensko',
		48.75,
		21.35,
		'',
		'Rozhanovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rozhanovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Železník',
		'Slovensko',
		49.091667,
		21.5,
		'Zeleznik%20erb.jpg',
		'Zeleznik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zeleznik.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Gbeľany',
		'Slovensko',
		49.21388889,
		18.84722222,
		'',
		'Gbelany-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gbelany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ruská Nová Ves',
		'Slovensko',
		48.977777777,
		21.324722222,
		'',
		'Ruska%20nova%20ves-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ruska-nova-ves.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišská Poruba',
		'Slovensko',
		49.038333333,
		21.3875,
		'',
		'Sarisska%20poruba-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sarisska-poruba.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Legnava',
		'Slovensko',
		49.338889,
		20.85,
		'',
		'Legnava-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/legnava.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Žlkovce',
		'Slovensko',
		48.458333,
		17.716667,
		'',
		'Zlkovce-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nováčany',
		'Slovensko',
		48.690278,
		21.071389,
		'',
		'Novacany-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/novacany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lukavica',
		'Slovensko',
		49.26333333,
		21.31888889,
		'Erb%20Lukavica.jpg',
		'Lukavica-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lukavica.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Mladonice',
		'Slovensko',
		48.35,
		19.15,
		'',
		'Horne%20mladonice-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-mladonice.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Drienovská Nová Ves',
		'Slovensko',
		48.9,
		21.241666666,
		'',
		'Drienovska%20nova%20ves-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drienovska-nova-ves.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Háj',
		'Slovensko',
		48.62777778,
		20.85416667,
		'',
		'Haj-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/haj.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Domaníky',
		'Slovensko',
		48.263333,
		18.99,
		'Domaniky-coat.gif',
		'Domaniky-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/domaniky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hucín',
		'Slovensko',
		48.564444,
		20.298889,
		'',
		'Gice11.JPG',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hucin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ižipovce',
		'Slovensko',
		49.140278,
		19.491111,
		'',
		'Izipovce-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/izipovce.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mrázovce',
		'Slovensko',
		49.115833333,
		21.670277777,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krivé',
		'Slovensko',
		49.291667,
		21.161111,
		'',
		'Krive-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hradište',
		'Slovensko',
		48.683333333,
		18.375,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerské Dechtáre',
		'Slovensko',
		48.24833333,
		20.03638889,
		'',
		'Gemerske%20dechtare-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenské Nové Mesto',
		'Slovensko',
		48.400833333,
		21.669444444,
		'',
		'Slovenske%20nove%20mesto-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hokovce',
		'Slovensko',
		48.155278,
		18.87,
		'',
		'Hokovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hokovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vavrečka',
		'Slovensko',
		49.3844,
		19.4694,
		'',
		'Vavrecka-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vavrecka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabičov',
		'Slovensko',
		48.534444,
		18.663611,
		'',
		'Hrabicov-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrabicov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tôň',
		'Slovensko',
		47.804444,
		17.838056,
		'',
		'Ton-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ton.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Lesná',
		'Slovensko',
		49.333333333,
		20.4375,
		'',
		'Velka%20lesna-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Rybnica',
		'Slovensko',
		48.821666666,
		22.176666666,
		'',
		'Vysna%20rybnica-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-rybnica.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dechtice',
		'Slovensko',
		48.54583333,
		17.595,
		'',
		'Dechtice-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dechtice.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Sklabiňa',
		'Slovensko',
		49.045833333,
		19.003888888,
		'Coat%20of%20Arms%20of%20Sklabi%C5%88a.svg',
		'Sklabina-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sklabina.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horný Pial',
		'Slovensko',
		48.15,
		18.466666666,
		'',
		'Horny%20pial-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horny-pial.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Cetín',
		'Slovensko',
		48.233333333,
		18.183333333,
		'Maly%20cetin%20erb.JPG',
		'Maly%20cetin-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/maly-cetin.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Štefurov',
		'Slovensko',
		49.175556,
		21.506667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stefurov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Stránske',
		'Slovensko',
		49.116667,
		18.7,
		'',
		'Stranske-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stranske.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hontianske Nemce',
		'Slovensko',
		48.28444444,
		18.98861111,
		'Coat%20of%20arms%20of%20Hontianske%20Nemce.jpg',
		'Hontianske%20nemce-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hontianske-nemce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Livinské Opatovce',
		'Slovensko',
		48.65,
		18.23333333,
		'',
		'Livinske%20opatovce-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bretejovce',
		'Slovensko',
		48.827777777,
		21.294444444,
		'',
		'Bretejovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bretejovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vysoké Tatry',
		'Slovensko',
		49.141944444,
		20.223055555,
		'Coat%20of%20Arms%20of%20Vysok%C3%A9%20Tatry.svg',
		'Vysoke%20tatry-poprad-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/vysoke-tatry.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hranovnica',
		'Slovensko',
		48.9875,
		20.308055555,
		'SVK%20Hranovnica%20COA.png',
		'Hranovnica-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hranovnica.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Hniezdne',
		'Slovensko',
		49.3,
		20.63333333,
		'',
		'Hniezdne-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hniezdne.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Košická Belá',
		'Slovensko',
		48.80361111,
		21.10666667,
		'',
		'Kosicka%20bela-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosicka-bela.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Paňa',
		'Slovensko',
		48.230278,
		18.226667,
		'Coat%20of%20arms%20of%20Pana.png',
		'Pana-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pana.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Sekule',
		'Slovensko',
		48.6,
		17,
		'',
		'Sekule-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrachovište',
		'Slovensko',
		48.71555556,
		17.73027778,
		'Coa%20Slovakia%20Town%20Bors%C3%B3s.svg',
		'Hrachoviste-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrachoviste.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Gbelce',
		'Slovensko',
		47.85055556,
		18.51111111,
		'',
		'Gbelce-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tovarné',
		'Slovensko',
		48.9125,
		21.758333,
		'',
		'Tovarne-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mirkovce',
		'Slovensko',
		48.888333333,
		21.326388888,
		'',
		'Mirkovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mirkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čifáre',
		'Slovensko',
		48.233333333,
		18.4,
		'',
		'Cifare-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vysoká',
		'Slovensko',
		49.1241,
		20.8875,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Žemliare',
		'Slovensko',
		48.15,
		18.6,
		'',
		'Zemliare-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemliare.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Janovce',
		'Slovensko',
		49.19027778,
		21.30444444,
		'',
		'Janovce-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/janovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Valkovce',
		'Slovensko',
		49.172222,
		21.533333,
		'',
		'Valkovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/valkovce.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Ždaňa',
		'Slovensko',
		48.56861111,
		18.75,
		'',
		'Horna%20zdana-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hronský Beňadik',
		'Slovensko',
		48.34416667,
		18.55583333,
		'',
		'Hronsky%20benadik-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Lipník',
		'Slovensko',
		49.328,
		20.7902,
		'',
		'Maly%20lipnik-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Kosihy',
		'Slovensko',
		47.75,
		17.88333333,
		'',
		'Male%20kosihy-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-kosihy.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hviezdoslavov',
		'Slovensko',
		48.0675,
		17.348055555,
		'',
		'Hviezdoslavov-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Ľubovňa',
		'Slovensko',
		49.316666666,
		20.683333333,
		'Coat%20of%20Arms%20of%20Star%C3%A1%20%C4%BDubov%C5%88a.svg',
		'Stara%20lubovna-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/stara-lubovna.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Čiližská Radvaň',
		'Slovensko',
		47.833055555,
		17.689722222,
		'',
		'Cilizska%20radvan-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cilizska-radvan.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Hutka',
		'Slovensko',
		48.683333333,
		21.35,
		'',
		'Vysna%20hutka-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-hutka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Margecany',
		'Slovensko',
		48.89277778,
		21.01361111,
		'',
		'Margecany-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/margecany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bukovina',
		'Slovensko',
		49.1344,
		19.4706,
		'',
		'Bukovina-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dačov Lom',
		'Slovensko',
		48.3225,
		19.25,
		'',
		'Dacov%20lom-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dacov-lom.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Lysica',
		'Slovensko',
		49.24444444,
		18.92194444,
		'',
		'Lysica-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Svidnička',
		'Slovensko',
		49.384167,
		21.568889,
		'',
		'Svidnicka-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svidnicka.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rudnianska Lehota',
		'Slovensko',
		48.8058,
		18.4632,
		'',
		'Rudnianska%20lehota-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rudnianska-lehota.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Bystričany',
		'Slovensko',
		48.65861111,
		18.51388889,
		'',
		'Bystricany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Muráň',
		'Slovensko',
		48.740277777,
		20.046944444,
		'',
		'Muran-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Ludince',
		'Slovensko',
		47.966666666,
		18.516666666,
		'',
		'Velke%20ludince-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-ludince.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Kečkovce',
		'Slovensko',
		49.383333,
		21.511667,
		'',
		'Keckovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/keckovce.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Spišské Tomášovce',
		'Slovensko',
		48.96277778,
		20.47333333,
		'',
		'Spisske%20tomasovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/spisske-tomasovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kosihovce',
		'Slovensko',
		48.181944,
		19.202222,
		'Coat%20of%20Arms%20of%20Kosihovce.svg',
		'Kosihovce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kosihovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Čertižné',
		'Slovensko',
		49.35,
		21.825,
		'',
		'Certizne-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vinosady',
		'Slovensko',
		48.31055556,
		17.29111111,
		'Vinosady%20erb%20150px.jpg',
		'Vinosady-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vinosady.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Podolie',
		'Slovensko',
		48.67222222,
		17.77222222,
		'',
		'Podolie-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podolie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Unín',
		'Slovensko',
		48.72861111,
		17.21472222,
		'',
		'Unin-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vaľkovňa',
		'Slovensko',
		48.83444444,
		20.06833333,
		'',
		'Valkovna-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dobroč',
		'Slovensko',
		48.47583333,
		19.56527778,
		'',
		'Dobroc-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Havaj',
		'Slovensko',
		49.256111111,
		21.785555555,
		'',
		'Havaj-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ratkovské Bystré',
		'Slovensko',
		48.6459,
		20.0567,
		'',
		'Ratkovske%20bystre-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kolíňany',
		'Slovensko',
		48.35916667,
		18.19111111,
		'',
		'Kolinany-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kocurany',
		'Slovensko',
		48.7714,
		18.5431,
		'',
		'Kocurany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Topoľa',
		'Slovensko',
		49.044166666,
		22.355833333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Valaská Belá',
		'Slovensko',
		48.88777778,
		18.39694444,
		'',
		'Valaska%20bela-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bodorová',
		'Slovensko',
		48.905,
		18.849444444,
		'',
		'Bodorova-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čečehov',
		'Slovensko',
		48.725,
		21.988889,
		'',
		'Cecehov-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Opatovská Nová Ves',
		'Slovensko',
		48.114722222,
		19.276111111,
		'',
		'Opatovska%20nova%20ves-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sejkov',
		'Slovensko',
		48.68197222,
		22.22351667,
		'',
		'Sejkov-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabské',
		'Slovensko',
		49.338611,
		21.073333,
		'',
		'Hrabske-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hendrichovce',
		'Slovensko',
		49.02138889,
		21,
		'Erb%20Hendrichovce.png',
		'Hendrichovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hendrichovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Senohrad',
		'Slovensko',
		48.3575,
		19.19722222,
		'',
		'Senohrad-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerská Hôrka',
		'Slovensko',
		48.533333333,
		20.377777777,
		'',
		'Gemerska%20horka-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Seč',
		'Slovensko',
		48.821111111,
		18.502777777,
		'',
		'Sec-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jelka',
		'Slovensko',
		48.14305556,
		17.50277778,
		'',
		'Jelka-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nesvady',
		'Slovensko',
		47.9275,
		18.12694444,
		'Coat%20of%20Arms%20of%20Nesvady.svg',
		'Nesvady-komarno-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/nesvady.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Váhovce',
		'Slovensko',
		48.25138889,
		17.78027778,
		'',
		'Vahovce-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Zálužie',
		'Slovensko',
		48.30944444,
		17.93888889,
		'Erb%20V.Z.jpg',
		'Velke%20zaluzie-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-zaluzie.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kyjov',
		'Slovensko',
		49.21666667,
		20.93972222,
		'',
		'Kyjov-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nový Salaš',
		'Slovensko',
		48.61666667,
		21.48333333,
		'',
		'Novy%20salas-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Spišská Belá',
		'Slovensko',
		49.185833333,
		20.456666666,
		'Coat%20of%20Arms%20of%20Spi%C5%A1sk%C3%A1%20Bel%C3%A1.svg',
		'Spisska%20bela-kezmarok-flag.svg',
		$elm$core$Maybe$Just('town'),
		$elm$core$Maybe$Just('media/coats/spisska-bela.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Korytné',
		'Slovensko',
		49.008333,
		20.836111,
		'',
		'Korytne-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lučivná',
		'Slovensko',
		49.052136111,
		20.143775,
		'SVK%20Lu%C4%8Divn%C3%A1%2C%20Poprad%20COA.png',
		'Lucivna-poprad-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lucivna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Donovaly',
		'Slovensko',
		48.8779,
		19.2264,
		'Donovaly%20CoA.svg',
		'Donovaly-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/donovaly.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Byšta',
		'Slovensko',
		48.531111111,
		21.541111111,
		'By%C5%A1ta%20erb.png',
		'Bysta-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bysta.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kvakovce',
		'Slovensko',
		48.9879,
		21.6712,
		'',
		'Kvakovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čabiny',
		'Slovensko',
		49.18222222,
		21.90055556,
		'',
		'Cabiny-medzilaborce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cabiny.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Tŕňa',
		'Slovensko',
		48.4677,
		21.6786,
		'',
		'Velka%20trna-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velka-trna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hrašovík',
		'Slovensko',
		48.75,
		21.316666666,
		'',
		'Hrasovik-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrasovik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Komjatná',
		'Slovensko',
		49.146388888,
		19.243888888,
		'',
		'Komjatna-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Záhor',
		'Slovensko',
		48.62222222,
		22.20694444,
		'',
		'Zahor-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zahor.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Polomka',
		'Slovensko',
		48.8525,
		19.85416667,
		'',
		'Polomka-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/polomka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Chmiňany',
		'Slovensko',
		49.00083333,
		21.06777778,
		'',
		'Chminany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chminany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Perín-Chym',
		'Slovensko',
		48.535,
		21.18638889,
		'',
		'Perin-chym-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/perin-chym.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Bešeňov',
		'Slovensko',
		48.041667,
		18.266667,
		'',
		'Besenov-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Leles',
		'Slovensko',
		48.46388889,
		22.03055556,
		'',
		'Leles-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/leles.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Chminianske Jakubovany',
		'Slovensko',
		48.99166667,
		21.00833333,
		'',
		'Chminianske%20jakubovany-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chminianske-jakubovany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sklabinský Podzámok',
		'Slovensko',
		49.052222222,
		19.026666666,
		'',
		'Sklabinsky%20podzamok-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sklabinsky-podzamok.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Torysa',
		'Slovensko',
		49.16111111,
		20.87777778,
		'',
		'Torysa-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/torysa.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rybky',
		'Slovensko',
		48.708889,
		17.3375,
		'',
		'Rybky-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ipeľský Sokolec',
		'Slovensko',
		48.016666666,
		18.816666666,
		'Erb%20obce%20Ipe%C4%BEsk%C3%BD%20Sokolec.gif',
		'Ipelsky%20sokolec-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ipelsky-sokolec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Zahorany',
		'Slovensko',
		48.46111111,
		20.01055556,
		'',
		'Horne%20zahorany-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-zahorany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Uličské Krivé',
		'Slovensko',
		48.991111111,
		22.436944444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ulicske-krive.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplínske Kopčany',
		'Slovensko',
		48.5894,
		21.9225,
		'',
		'Zemplinske%20kopcany-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemplinske-kopcany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Dražice',
		'Slovensko',
		48.437222222,
		20.066388888,
		'',
		'Drazice-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/drazice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zboj',
		'Slovensko',
		49.028056,
		22.482778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zboj.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nitrianske Sučany',
		'Slovensko',
		48.7304,
		18.4701,
		'',
		'Nitrianske%20sucany-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chrasť nad Hornádom',
		'Slovensko',
		48.93333333,
		20.7,
		'',
		'Chrast%20nad%20hornadom-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chrast-nad-hornadom.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Gyňov',
		'Slovensko',
		48.588333333,
		21.304166666,
		'',
		'Gynov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gynov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Holumnica',
		'Slovensko',
		49.233333,
		20.525,
		'',
		'Holumnica-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horňany',
		'Slovensko',
		48.7793,
		18.1983,
		'',
		'Hornany-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hornany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šútovce',
		'Slovensko',
		48.8014,
		18.5368,
		'',
		'Sutovce-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sutovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Leľa',
		'Slovensko',
		47.858333,
		18.773611,
		'',
		'Lela-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zvončín',
		'Slovensko',
		48.4,
		17.504167,
		'',
		'Zvoncin-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zvoncin.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Chľaba',
		'Slovensko',
		47.83138889,
		18.82555556,
		'',
		'Chlaba-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chlaba.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Sokoľ',
		'Slovensko',
		48.813333,
		21.219722,
		'',
		'Sokol-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sokol.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hladovka',
		'Slovensko',
		49.370277777,
		19.758888888,
		'',
		'Hladovka-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Henckovce',
		'Slovensko',
		48.716666666,
		20.433333333,
		'',
		'Henckovce-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/henckovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Matejovce nad Hornádom',
		'Slovensko',
		48.91666667,
		20.67138889,
		'',
		'Matejovce%20nad%20hornadom-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/matejovce-nad-hornadom.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hencovce',
		'Slovensko',
		48.87222222,
		21.73,
		'',
		'Hencovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hencovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hubina',
		'Slovensko',
		48.61805556,
		17.88638889,
		'',
		'Hubina-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Semerovo',
		'Slovensko',
		48.016667,
		18.35,
		'',
		'Semerovo-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/semerovo.jpg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Záborské',
		'Slovensko',
		48.946388888,
		21.288888888,
		'',
		'Zaborske-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zaborske.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Rosina',
		'Slovensko',
		49.179444444,
		18.769166666,
		'',
		'Rosina-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rosina.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Čausa',
		'Slovensko',
		48.7775,
		18.6944,
		'',
		'Velka%20causa-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kusín',
		'Slovensko',
		48.814444,
		22.063333,
		'',
		'Kusin-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kusin.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Rimavské Brezovo',
		'Slovensko',
		48.5396,
		19.963,
		'',
		'Rimavske%20brezovo-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerček',
		'Slovensko',
		48.316667,
		19.993333,
		'',
		'Gemercek-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Choča',
		'Slovensko',
		48.366666666,
		18.333333333,
		'',
		'Choca-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/choca.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kynceľová',
		'Slovensko',
		48.750833,
		19.186111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kyncelova.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kolačno',
		'Slovensko',
		48.5925,
		18.425556,
		'',
		'Kolacno-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kolacno.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nedanovce',
		'Slovensko',
		48.593056,
		18.291667,
		'',
		'Nedanovce-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Klokoč',
		'Slovensko',
		48.502778,
		19.338889,
		'',
		'Klokoc-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klokoc.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubá',
		'Slovensko',
		47.85,
		18.595833,
		'',
		'Luba-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolná Mariková',
		'Slovensko',
		49.20805556,
		18.35611111,
		'',
		'Dolna%20marikova-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolna-marikova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pusté Úľany',
		'Slovensko',
		48.23333333,
		17.56944444,
		'',
		'Puste%20ulany-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerská Panica',
		'Slovensko',
		48.4738444,
		20.3511586,
		'',
		'Gemerska%20panica-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gemerska-panica.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hodkovce',
		'Slovensko',
		48.67722222,
		21.09972222,
		'',
		'Hodkovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hodkovce.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Dubodiel',
		'Slovensko',
		48.7625,
		18.108333,
		'',
		'Dubodiel-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubodiel.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Chlmec',
		'Slovensko',
		48.888055555,
		21.939166666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrachovo',
		'Slovensko',
		48.46361111,
		19.95083333,
		'',
		'Hrachovo-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrachovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hradište pod Vrátnom',
		'Slovensko',
		48.627222222,
		17.486944444,
		'',
		'Hradiste%20pod%20vratnom-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hradiste-pod-vratnom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerské Michalovce',
		'Slovensko',
		48.437,
		20.2124,
		'',
		'Gemerske%20michalovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sikenička',
		'Slovensko',
		47.933333,
		18.681944,
		'',
		'Sikenicka-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Družstevná pri Hornáde',
		'Slovensko',
		48.802777777,
		21.248611111,
		'',
		'Druzstevna%20pri%20hornade-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sasinkovo',
		'Slovensko',
		48.370833,
		17.85,
		'',
		'Sasinkovo-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lužany',
		'Slovensko',
		48.516667,
		18.016667,
		'',
		'Luzany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/luzany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Slatina',
		'Slovensko',
		48.1471,
		18.9036,
		'',
		'Slatina-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slatina.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Bystrá',
		'Slovensko',
		49.244444444,
		21.816666666,
		'',
		'Bystra-stropkov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Livina',
		'Slovensko',
		48.6496,
		18.2519,
		'',
		'Livina-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Skerešovo',
		'Slovensko',
		48.504167,
		20.2,
		'',
		'Skeresovo-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vydrná',
		'Slovensko',
		49.203,
		18.2502,
		'',
		'Vydrna-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hodejov',
		'Slovensko',
		48.30222222,
		19.99638889,
		'',
		'Hodejov-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hodejov.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Gemerský Sad',
		'Slovensko',
		48.58527778,
		20.31472222,
		'',
		'Gemersky%20sad-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/gemersky-sad.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Tajná',
		'Slovensko',
		48.263056,
		18.361667,
		'',
		'Tajna-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tajna.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Heľpa',
		'Slovensko',
		48.86055556,
		19.96944444,
		'Helpa%20erb.jpg',
		'Helpa-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/helpa.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Tužina',
		'Slovensko',
		48.89833333,
		18.6125,
		'Wappen-Tuzina.gif',
		'Tuzina-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tuzina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Trenčianske Mitice',
		'Slovensko',
		48.82,
		18.1178,
		'',
		'Trencianske%20mitice-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rakovice',
		'Slovensko',
		48.561666666,
		17.740277777,
		'',
		'Rakovice-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rakovice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Prituľany',
		'Slovensko',
		49.128889,
		21.775,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pritulany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hodruša-Hámre',
		'Slovensko',
		48.455833333,
		18.796666666,
		'',
		'Hodrusa-hamre-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chotča',
		'Slovensko',
		49.246666666,
		21.682222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chotca.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mlynky',
		'Slovensko',
		48.852778,
		20.429167,
		'',
		'Mlynky-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mlynky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Komoča',
		'Slovensko',
		47.948888888,
		18.0225,
		'',
		'Komoca-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/komoca.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Orvište',
		'Slovensko',
		48.62055556,
		17.79,
		'',
		'Velke%20orviste-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-orviste.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Kršteňany',
		'Slovensko',
		48.6444,
		18.4125,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ratnovce',
		'Slovensko',
		48.55805556,
		17.84555556,
		'',
		'Ratnovce-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ratnovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ratkovce',
		'Slovensko',
		48.467222222,
		17.719722222,
		'',
		'Ratkovce-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Geča',
		'Slovensko',
		48.62777778,
		21.30833333,
		'',
		'Geca-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/geca.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hosťová',
		'Slovensko',
		48.33888889,
		18.20722222,
		'',
		'Hostova-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hostova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Stránska',
		'Slovensko',
		48.403333333,
		20.280555555,
		'',
		'Stranska-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stranska.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ohradzany',
		'Slovensko',
		48.997778,
		21.84,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ohradzany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Snežnica',
		'Slovensko',
		49.2575,
		18.7925,
		'',
		'Sneznica-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhá Ves',
		'Slovensko',
		48.5,
		20.43333333,
		'',
		'Dlha%20ves-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dlha-ves.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Studená',
		'Slovensko',
		48.1614,
		19.9584,
		'',
		'Studena-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vysoká nad Kysucou',
		'Slovensko',
		49.380277777,
		18.548333333,
		'',
		'Vysoka%20nad%20kysucou-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Merašice',
		'Slovensko',
		48.463889,
		17.944444,
		'',
		'Merasice-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chrámec',
		'Slovensko',
		48.2777,
		20.1851,
		'',
		'Chramec-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čierny Brod',
		'Slovensko',
		48.15,
		17.65944444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierny-brod.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tekolďany',
		'Slovensko',
		48.491667,
		17.904167,
		'',
		'Tekoldany-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Višňov',
		'Slovensko',
		48.75,
		21.666667,
		'',
		'Visnov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Prašník',
		'Slovensko',
		48.65111111,
		17.68888889,
		'',
		'Prasnik-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prasnik.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Teplička',
		'Slovensko',
		48.91,
		20.5889,
		'',
		'Teplicka-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovský Peter',
		'Slovensko',
		49.053402777,
		19.734491666,
		'',
		'Liptovsky%20peter-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovsky-peter.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Žíp',
		'Slovensko',
		48.364583333,
		20.201666666,
		'',
		'Zip-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zamarovce',
		'Slovensko',
		48.90916667,
		18.05111111,
		'',
		'Zamarovce-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zamarovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Konrádovce',
		'Slovensko',
		48.2993,
		19.9047,
		'',
		'Konradovce-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hlivištia',
		'Slovensko',
		48.805,
		22.218055555,
		'',
		'Hlivistia-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bielovce',
		'Slovensko',
		48,
		18.783333333,
		'',
		'Bielovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bielovce.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Chrabrany',
		'Slovensko',
		48.533333,
		18.141667,
		'Chrabrany.jpg',
		'Chrabrany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chrabrany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Borovce',
		'Slovensko',
		48.57666667,
		17.74611111,
		'',
		'Borovce-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/borovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Španie Pole',
		'Slovensko',
		48.5207,
		20.1267,
		'',
		'Spanie%20pole-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabkov',
		'Slovensko',
		48.959166666,
		21.018055555,
		'Erb%20obce%20Hrabkov.png',
		'Hrabkov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrabkov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Trávnik',
		'Slovensko',
		47.776389,
		17.798056,
		'',
		'Travnik-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/travnik.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rumince',
		'Slovensko',
		48.37,
		20.287222222,
		'',
		'Rumince-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kyjatice',
		'Slovensko',
		48.5302,
		20.0119,
		'',
		'Kyjatice-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sebedín-Bečov',
		'Slovensko',
		48.636111,
		19.238889,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sebedin-becov.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Nechválova Polianka',
		'Slovensko',
		49.0722,
		22.0889,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lodno',
		'Slovensko',
		49.3345,
		18.8682,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Porúbka',
		'Slovensko',
		49.030277777,
		19.734444444,
		'Erb%20Liptovska%20Porubka.jpg',
		'Liptovska%20porubka-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovska-porubka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Slivník',
		'Slovensko',
		49.11349,
		21.27536,
		'',
		'Velky%20slivnik-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-slivnik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Osádka',
		'Slovensko',
		49.1843,
		19.3845,
		'',
		'Osadka-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Poráč',
		'Slovensko',
		48.88388889,
		20.72472222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/porac.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Soľnička',
		'Slovensko',
		48.475,
		21.958333,
		'',
		'Solnicka-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hostie',
		'Slovensko',
		48.45,
		18.4375,
		'',
		'Hostie-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hostie.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Povrazník',
		'Slovensko',
		48.716667,
		19.363889,
		'',
		'Povraznik-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Boca',
		'Slovensko',
		48.925,
		19.751666666,
		'',
		'Vysna%20boca-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-boca.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kľačno',
		'Slovensko',
		48.9125,
		18.65777778,
		'',
		'Klacno-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ivachnová',
		'Slovensko',
		49.09361111,
		19.40833333,
		'',
		'Ivachnova-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ivachnova.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Svederník',
		'Slovensko',
		49.262778,
		18.644444,
		'',
		'Svedernik-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lutiše',
		'Slovensko',
		49.291667,
		18.955556,
		'',
		'Lutise-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Závažná Poruba',
		'Slovensko',
		49.05388889,
		19.64916667,
		'',
		'Zavazna%20poruba-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zavazna-poruba.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kľušov',
		'Slovensko',
		49.24805556,
		21.25805556,
		'',
		'Klusov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zbyňov',
		'Slovensko',
		49.120833,
		18.65,
		'',
		'Zbynov-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zbynov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľaty',
		'Slovensko',
		48.522222,
		21.661111,
		'',
		'Velaty-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velaty.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mojzesovo',
		'Slovensko',
		48.133333,
		18.2375,
		'',
		'Mojzesovo-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mojzesovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Mankovce',
		'Slovensko',
		48.425,
		18.325,
		'',
		'Mankovce-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Neverice',
		'Slovensko',
		48.366667,
		18.275,
		'',
		'Neverice-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Medzany',
		'Slovensko',
		49.041667,
		21.15,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/medzany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krnča',
		'Slovensko',
		48.55,
		18.25,
		'',
		'Krnca-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Žipov',
		'Slovensko',
		48.58333333,
		21.65,
		'',
		'Nizny%20zipov-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-zipov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Švošov',
		'Slovensko',
		49.125,
		19.1975,
		'',
		'Svosov-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/svosov.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kunešov',
		'Slovensko',
		48.7319,
		18.8695,
		'Kune%C5%A1ov%20Wappen.png',
		'Kunesov-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malužiná',
		'Slovensko',
		48.979722222,
		19.770555555,
		'',
		'Maluzina-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/maluzina.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kľače',
		'Slovensko',
		49.107222,
		18.646667,
		'',
		'Klace-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vitanová',
		'Slovensko',
		49.355,
		19.72944444,
		'COA%20village%20Vitanov%C3%A1.png',
		'Vitanova-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Štefanov nad Oravou',
		'Slovensko',
		49.3573,
		19.5087,
		'',
		'Stefanov%20nad%20oravou-tvrdosin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lužianky',
		'Slovensko',
		48.341666666,
		18.031944444,
		'',
		'Luzianky-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Turík',
		'Slovensko',
		49.107111111,
		19.382583333,
		'',
		'Turik-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Osadné',
		'Slovensko',
		49.14305556,
		22.15222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kurov',
		'Slovensko',
		49.341667,
		21.133333,
		'',
		'Kurov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kurov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Udiča',
		'Slovensko',
		49.16666667,
		18.4,
		'',
		'Udica-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/udica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Slivník',
		'Slovensko',
		48.6,
		21.557,
		'',
		'Slivnik-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slivnik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Slepčany',
		'Slovensko',
		48.316667,
		18.333333,
		'',
		'Slepcany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kamenný Most',
		'Slovensko',
		47.85333333,
		18.65416667,
		'',
		'Kamenny%20most-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovský Trnovec',
		'Slovensko',
		49.12038,
		19.54709,
		'',
		'Liptovsky%20trnovec-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovsky-trnovec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Kráľová',
		'Slovensko',
		48.24388889,
		17.91527778,
		'Erb%20horna%20kralova.jpg',
		'Horna%20kralova-sala-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horna-kralova.jpg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Smrečany',
		'Slovensko',
		49.119444444,
		19.651666666,
		'Smrecany%20erb.jpg',
		'Smrecany-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mojš',
		'Slovensko',
		49.2,
		18.816667,
		'',
		'Mojs-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Chlievany',
		'Slovensko',
		48.7,
		18.225,
		'',
		'Velke%20chlievany-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Víťazovce',
		'Slovensko',
		49.010277777,
		21.801388888,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bobrovček',
		'Slovensko',
		49.1425,
		19.601388888,
		'',
		'Bobrovcek-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bobrovcek.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veterná Poruba',
		'Slovensko',
		49.1091,
		19.6763,
		'',
		'Veterna%20poruba-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/veterna-poruba.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Richnava',
		'Slovensko',
		48.925,
		20.91944444,
		'',
		'Richnava-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/richnava.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ľubeľa',
		'Slovensko',
		49.052778,
		19.480556,
		'',
		'Lubela-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lubela.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lipové',
		'Slovensko',
		47.840278,
		17.855,
		'',
		'Lipove-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lipove.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Moravany',
		'Slovensko',
		48.738889,
		21.783333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/moravany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Chyndice',
		'Slovensko',
		48.2897,
		18.2864,
		'',
		'Velke%20chyndice-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Medvedie',
		'Slovensko',
		49.398889,
		21.640278,
		'',
		'Medvedie-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/medvedie.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Brezov',
		'Slovensko',
		49.141667,
		21.491667,
		'',
		'Brezov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Kamenec',
		'Slovensko',
		48.36222222,
		21.80666667,
		'',
		'Velky%20kamenec-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-kamenec.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pribeta',
		'Slovensko',
		47.9,
		18.31666667,
		'',
		'Pribeta-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pribeta.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Starý Tekov',
		'Slovensko',
		48.25,
		18.533333333,
		'Erbstarytekov.gif',
		'Stary%20tekov-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišské Bohdanovce',
		'Slovensko',
		48.84805556,
		21.31722222,
		'',
		'Sarisske%20bohdanovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ovčie',
		'Slovensko',
		48.963055555,
		20.976944444,
		'',
		'Ovcie-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ovcie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pribiš',
		'Slovensko',
		49.216666666,
		19.4,
		'',
		'Pribis-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pribis.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Lehota',
		'Slovensko',
		48.46166667,
		18.56055556,
		'',
		'Velka%20lehota-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Snakov',
		'Slovensko',
		49.325,
		21.047222,
		'Erbsnakov.jpg',
		'Snakov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/snakov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ortuťová',
		'Slovensko',
		49.2695,
		21.4559,
		'',
		'Ortutova-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jarok',
		'Slovensko',
		48.27777778,
		17.95555556,
		'',
		'Jarok-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jarok.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kremnické Bane',
		'Slovensko',
		48.73611111,
		18.90666667,
		'',
		'Kremnicke%20bane-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kremnicke-bane.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nemčiňany',
		'Slovensko',
		48.305556,
		18.444444,
		'',
		'Nemcinany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nemcinany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Telince',
		'Slovensko',
		48.231111111,
		18.368333333,
		'',
		'Telince-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Velčice',
		'Slovensko',
		48.416667,
		18.305556,
		'',
		'Velcice-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šiba',
		'Slovensko',
		49.230556,
		21.216667,
		'',
		'Siba-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hôrky',
		'Slovensko',
		49.204167,
		18.691667,
		'',
		'Horky-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Žipov',
		'Slovensko',
		48.965833333,
		21.085555555,
		'Zipov-blason.jpg',
		'Zipov-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zipov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Staré',
		'Slovensko',
		48.861111,
		21.875,
		'',
		'Stare-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tovarníky',
		'Slovensko',
		48.57361111,
		18.14444444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lazisko',
		'Slovensko',
		49.029275,
		19.542505555,
		'Coa%20Slovakia%20Town%20Lazisko.svg',
		'Lazisko-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lazisko.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kostolná-Záriečie',
		'Slovensko',
		48.877777777,
		17.966666666,
		'',
		'Kostolna-zariecie-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kostolna-zariecie.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kravany nad Dunajom',
		'Slovensko',
		47.76666667,
		18.48333333,
		'',
		'Kravany%20nad%20dunajom-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kravany-nad-dunajom.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nededza',
		'Slovensko',
		49.219722222,
		18.836111111,
		'',
		'Nededza-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Červenica pri Sabinove',
		'Slovensko',
		49.1352,
		21.0257,
		'',
		'Cervenica%20pri%20sabinove-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Silická Jablonica',
		'Slovensko',
		48.56666667,
		20.61666667,
		'',
		'Silicka%20jablonica-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Selec',
		'Slovensko',
		48.7789,
		17.9915,
		'',
		'Selec-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/selec.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Renčišov',
		'Slovensko',
		49.095833,
		20.966667,
		'',
		'Rencisov-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lascov',
		'Slovensko',
		49.156944,
		21.475,
		'',
		'Lascov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Volkovce',
		'Slovensko',
		48.338889,
		18.455556,
		'',
		'Volkovce-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/volkovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ovčiarsko',
		'Slovensko',
		49.223056,
		18.661389,
		'',
		'Ovciarsko-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Letanovce',
		'Slovensko',
		48.97777778,
		20.46666667,
		'',
		'Letanovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nevoľné',
		'Slovensko',
		48.671111111,
		18.943888888,
		'',
		'Nevolne-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pravotice',
		'Slovensko',
		48.683333,
		18.294444,
		'',
		'Pravotice-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pravotice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Milhosť',
		'Slovensko',
		48.53888889,
		21.26666667,
		'',
		'Milhost-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/milhost.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Paština Závada',
		'Slovensko',
		49.2114,
		18.6389,
		'',
		'Pastina%20zavada-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pastina-zavada.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kalameny',
		'Slovensko',
		49.1254,
		19.4152,
		'',
		'Kalameny-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Pole',
		'Slovensko',
		48.53944444,
		18.56638889,
		'',
		'Velke%20pole-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-pole.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Krasňany',
		'Slovensko',
		49.21305556,
		18.88805556,
		'',
		'Krasnany-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Vozokany',
		'Slovensko',
		48.30972222,
		18.39722222,
		'',
		'Male%20vozokany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-vozokany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Tročany',
		'Slovensko',
		49.183333,
		21.322222,
		'',
		'Trocany-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trocany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Regetovka',
		'Slovensko',
		49.4205,
		21.2743,
		'',
		'Regetovka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šuja',
		'Slovensko',
		49.0675,
		18.628333333,
		'',
		'Suja-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rajčany',
		'Slovensko',
		48.611111,
		18.233333,
		'',
		'Rajcany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rajcany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovské Kľačany',
		'Slovensko',
		49.03333333,
		19.48333333,
		'',
		'Liptovske%20klacany-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovske-klacany.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Turá',
		'Slovensko',
		48.15,
		18.583333333,
		'',
		'Tura-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krná',
		'Slovensko',
		48.51,
		19.740278,
		'',
		'Krna-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kozí Vrbovok',
		'Slovensko',
		48.299722222,
		19.115,
		'',
		'Kozi%20vrbovok-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kozi-vrbovok.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Melčice-Lieskové',
		'Slovensko',
		48.84527778,
		17.91777778,
		'',
		'Melcice-lieskove-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/melcice-lieskove.svg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sokolovce',
		'Slovensko',
		48.53611111,
		17.845,
		'',
		'Sokolovce-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Michal nad Žitavou',
		'Slovensko',
		48.1833,
		18.2833,
		'',
		'Michal%20nad%20zitavou-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/michal-nad-zitavou.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lutila',
		'Slovensko',
		48.61472222,
		18.84111111,
		'',
		'Lutila-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lutila.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Čechynce',
		'Slovensko',
		48.25638889,
		18.16027778,
		'',
		'Cechynce-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nemečky',
		'Slovensko',
		48.670833,
		18.116667,
		'',
		'Nemecky-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nemecky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jabloňovce',
		'Slovensko',
		48.316666666,
		18.8,
		'',
		'Jablonovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jablonovce.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Lednice',
		'Slovensko',
		49.068611111,
		18.572222222,
		'',
		'Male%20lednice-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lontov',
		'Slovensko',
		48.05,
		18.783333333,
		'',
		'Lontov-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lontov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Tehla',
		'Slovensko',
		48.183333333,
		18.383333333,
		'',
		'Tehla-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolný Ohaj',
		'Slovensko',
		48.08333333,
		18.25,
		'',
		'Dolny%20ohaj-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dolny-ohaj.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lietavská Svinná-Babkov',
		'Slovensko',
		49.15277778,
		18.675,
		'',
		'Lietavska%20svinna-babkov-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lietavska-svinna-babkov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovský Ondrej',
		'Slovensko',
		49.097222222,
		19.713055555,
		'',
		'Liptovsky%20ondrej-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Klíž',
		'Slovensko',
		48.55,
		18.3667,
		'',
		'Velky%20kliz-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hrabovka',
		'Slovensko',
		48.933333,
		18.038889,
		'',
		'Hrabovka-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrabovka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Virt',
		'Slovensko',
		47.75,
		18.316667,
		'',
		'Virt-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/virt.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Levkuška',
		'Slovensko',
		48.4575,
		20.264722222,
		'',
		'Levkuska-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/levkuska.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Olováry',
		'Slovensko',
		48.15,
		19.408333,
		'',
		'Olovary-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/olovary.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Petrova Lehota',
		'Slovensko',
		48.8713,
		18.1718,
		'',
		'Petrova%20lehota-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/petrova-lehota.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sazdice',
		'Slovensko',
		48.083333333,
		18.8,
		'',
		'Sazdice-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Solčianky',
		'Slovensko',
		48.619444,
		18.197222,
		'Solcianky-erb.gif',
		'Solcianky-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/solcianky.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Málaš',
		'Slovensko',
		48.05,
		18.533333333,
		'',
		'Malas-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kleňany',
		'Slovensko',
		48.118056,
		19.072222,
		'',
		'Klenany-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/klenany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľký Ďur',
		'Slovensko',
		48.2083,
		18.4458,
		'',
		'Velky%20dur-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velky-dur.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Štefanovičová',
		'Slovensko',
		48.186389,
		18.085,
		'',
		'Stefanovicova-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Starý Hrádok',
		'Slovensko',
		48.15,
		18.633333333,
		'',
		'Stary%20hradok-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krškany',
		'Slovensko',
		48.221388888,
		18.671111111,
		'',
		'Krskany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krskany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Lapáš',
		'Slovensko',
		48.3013,
		18.181,
		'',
		'Maly%20lapas-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/maly-lapas.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Mestečko',
		'Slovensko',
		49.175,
		18.25833333,
		'',
		'Mestecko-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Hradná',
		'Slovensko',
		48.7701,
		18.14,
		'',
		'Velka%20hradna-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sikenica',
		'Slovensko',
		48.075,
		18.716666666,
		'',
		'Sikenica-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Golianovo',
		'Slovensko',
		48.26833333,
		18.18666667,
		'Golianovo%20Erb.GIF',
		'Vydrany-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/golianovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Brehy',
		'Slovensko',
		48.40722222,
		18.64944444,
		'',
		'Brehy-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malatíny',
		'Slovensko',
		49.0589,
		19.4558,
		'',
		'Malatiny-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/malatiny.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Radobica',
		'Slovensko',
		48.585277777,
		18.5,
		'',
		'Radobica-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Kosihy',
		'Slovensko',
		47.7581,
		17.8819,
		'Coa%20Slovakia%20Town%20Ve%C4%BEk%C3%A9%20Kosihy.svg',
		'Velke%20kosihy-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-kosihy.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Chyndice',
		'Slovensko',
		48.3,
		18.28333333,
		'Male%20chyndice%20erb.gif',
		'Male%20chyndice-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-chyndice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Krakovany',
		'Slovensko',
		48.610555555,
		17.755277777,
		'',
		'Krakovany-piestany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krakovany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Strelníky',
		'Slovensko',
		48.72388889,
		19.39305556,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/strelniky.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Ivanovce',
		'Slovensko',
		48.830278,
		17.904722,
		'',
		'Ivanovce-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ivanovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sádočné',
		'Slovensko',
		49.021322222,
		18.549802777,
		'',
		'Sadocne-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ladzany',
		'Slovensko',
		48.263889,
		18.905556,
		'',
		'Ladzany-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ladzany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Turčianky',
		'Slovensko',
		48.580556,
		18.320833,
		'',
		'Turcianky-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kostolná Ves',
		'Slovensko',
		48.8071,
		18.49,
		'',
		'Kostolna%20ves-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kostolna-ves.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kalonda',
		'Slovensko',
		48.259722,
		19.655278,
		'',
		'Kalonda-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalonda.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Prochot',
		'Slovensko',
		48.611944,
		18.706667,
		'',
		'Palarikovo-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prochot.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Žemberovce',
		'Slovensko',
		48.258341666,
		18.737313888,
		'',
		'Zemberovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dvorníky',
		'Slovensko',
		48.35777778,
		17.79694444,
		'Dvornicky%20erb.png',
		'Dvorniky-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dvorniky.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Stupné',
		'Slovensko',
		49.193055555,
		18.440277777,
		'',
		'Stupne-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mýtne Ludany',
		'Slovensko',
		48.166666666,
		18.666666666,
		'',
		'Mytne%20ludany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mytne-ludany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Repište',
		'Slovensko',
		48.5155,
		18.8452,
		'',
		'Repiste-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Šurianky',
		'Slovensko',
		48.42472222,
		18.02111111,
		'%C5%A0urianky%20erb.jpg',
		'Surianky-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/surianky.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Kozmálovce',
		'Slovensko',
		48.283333333,
		18.516666666,
		'Coat%20of%20arms%20of%20Mal%C3%A9%20Kozm%C3%A1lovce.jpg',
		'Male%20kozmalovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vrbovka',
		'Slovensko',
		48.090278,
		19.408333,
		'Vrbovka%20coat%20of%20arms.png',
		'Vrbovka-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vrbovka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zemiansky Vrbovok',
		'Slovensko',
		48.333611111,
		19.143333333,
		'',
		'Zemiansky%20vrbovok-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pavlova Ves',
		'Slovensko',
		49.129722222,
		19.583888888,
		'',
		'Pavlova%20ves-liptovsky%20mikulas-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pavlova-ves.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Tesáre',
		'Slovensko',
		48.6,
		18.086111,
		'',
		'Tesare-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Miezgovce',
		'Slovensko',
		48.720555555,
		18.314166666,
		'',
		'Miezgovce-banovce%20nad%20bebravou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/miezgovce.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Uňatín',
		'Slovensko',
		48.295833,
		19.0625,
		'',
		'Unatin-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malá Lehota',
		'Slovensko',
		48.498888888,
		18.568888888,
		'',
		'Velke%20dvorany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mala-lehota.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhé Klčovo',
		'Slovensko',
		48.8112,
		21.7385,
		'',
		'Dlhe%20klcovo-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dlhe-klcovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hul',
		'Slovensko',
		48.1,
		18.266667,
		'',
		'Hul-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hul.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Hrušovany',
		'Slovensko',
		48.436388888,
		18.093888888,
		'',
		'Hrusovany-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tŕnie',
		'Slovensko',
		48.605556,
		19.033333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšné nad Hronom',
		'Slovensko',
		48.166666666,
		18.583333333,
		'',
		'Vysne%20nad%20hronom-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kamenín',
		'Slovensko',
		47.888056,
		18.644444,
		'',
		'Kamenin-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Kozmálovce',
		'Slovensko',
		48.270833333,
		18.538888888,
		'',
		'Velke%20kozmalovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Norovce',
		'Slovensko',
		48.633333,
		18.177778,
		'',
		'Pata-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ostratice',
		'Slovensko',
		48.644444,
		18.280556,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Žirany',
		'Slovensko',
		48.378889,
		18.174444,
		'',
		'Zirany-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zirany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Radava',
		'Slovensko',
		48.091667,
		18.3,
		'',
		'Radava-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kozelník',
		'Slovensko',
		48.5125,
		18.997222,
		'',
		'Kozelnik-banska%20stiavnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Malé Uherce',
		'Slovensko',
		48.6213,
		18.4027,
		'',
		'Male%20uherce-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/male-uherce.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Biskupová',
		'Slovensko',
		48.4625,
		17.983333,
		'',
		'Biskupova-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krásno',
		'Slovensko',
		48.59722222,
		18.30833333,
		'',
		'Krasno-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trebeľovce',
		'Slovensko',
		48.284166666,
		19.715,
		'',
		'Trebelovce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nový Tekov',
		'Slovensko',
		48.25,
		18.516666666,
		'',
		'Novy%20tekov-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Vieska',
		'Slovensko',
		47.86666667,
		18.46666667,
		'COA%20Nov%C3%A1%20Vieska.svg',
		'Nova%20vieska-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nova-vieska.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Slaská',
		'Slovensko',
		48.6572,
		18.8349,
		'',
		'Slaska-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jasová',
		'Slovensko',
		47.989444,
		18.396389,
		'',
		'Jasova-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Myjava',
		'Slovensko',
		48.7925,
		17.59277778,
		'',
		'Stara%20myjava-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Prietržka',
		'Slovensko',
		48.805,
		17.196111,
		'',
		'Prietrzka-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prietrzka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Šmigovec',
		'Slovensko',
		48.891388888,
		22.317222222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Oľšavica',
		'Slovensko',
		49.083333333,
		20.753333333,
		'',
		'Olsavica-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/olsavica.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pčoliné',
		'Slovensko',
		49.065556,
		22.171111,
		'',
		'Pcoline-snina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vápeník',
		'Slovensko',
		49.391667,
		21.541667,
		'',
		'Vapenik-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Žabokreky',
		'Slovensko',
		49.024569444,
		18.924413888,
		'',
		'Zabokreky-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zabokreky.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Blatné Remety',
		'Slovensko',
		48.707777777,
		22.105555555,
		'',
		'Blatne%20remety-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jablonka',
		'Slovensko',
		48.72472222,
		17.60972222,
		'',
		'Jablonka-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Prievaly',
		'Slovensko',
		48.55666667,
		17.34888889,
		'Prievaly%20erb.png',
		'Prievaly-senica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/prievaly.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Teriakovce',
		'Slovensko',
		48.989444444,
		21.309722222,
		'',
		'Teriakovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Skačany',
		'Slovensko',
		48.6608,
		18.3785,
		'',
		'Skacany-partizanske-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rakovo',
		'Slovensko',
		48.987222222,
		18.88,
		'Coat%20of%20arms%20Rakovo.gif',
		'Rakovo-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rakovo.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Zemplínska Nová Ves',
		'Slovensko',
		48.5794,
		21.6678,
		'',
		'Zemplinska%20nova%20ves-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zemplinska-nova-ves.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Imeľ',
		'Slovensko',
		47.90222222,
		18.14472222,
		'',
		'Imel-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/imel.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Moštenica',
		'Slovensko',
		48.806944,
		19.291667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Príbovce',
		'Slovensko',
		48.9984,
		18.8816,
		'',
		'Pribovce-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pribovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Záborie',
		'Slovensko',
		49.036111111,
		18.985555555,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Lúžna',
		'Slovensko',
		48.94166667,
		19.31944444,
		'',
		'Liptovska%20luzna-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovska-luzna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malachov',
		'Slovensko',
		48.71,
		19.09,
		'',
		'Malachov-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/malachov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kľak',
		'Slovensko',
		48.58333333,
		18.64166667,
		'',
		'Klak-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hermanovce',
		'Slovensko',
		49.04583333,
		21.01666667,
		'',
		'Hermanovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kolbasov',
		'Slovensko',
		49.006389,
		22.381944,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Majere',
		'Slovensko',
		49.3965,
		20.3768,
		'',
		'Majere-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/majere.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Križovany nad Dudváhom',
		'Slovensko',
		48.32361111,
		17.65555556,
		'',
		'Krizovany%20nad%20dudvahom-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slanec',
		'Slovensko',
		48.63611111,
		21.47861111,
		'',
		'Slanec-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ležiachov',
		'Slovensko',
		48.980277777,
		18.857777777,
		'',
		'Leziachov-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/leziachov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Šandal',
		'Slovensko',
		49.185,
		21.622777777,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sandal.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vinodol',
		'Slovensko',
		48.192222222,
		18.201944444,
		'Vinodol%20Coat%20of%20arms.jpg',
		'Vinodol-nitra-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vinodol.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Dlhé Pole',
		'Slovensko',
		49.30833333,
		18.63194444,
		'',
		'Dlhe%20pole-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dlhe-pole.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sľažany',
		'Slovensko',
		48.3875,
		18.32694444,
		'',
		'Slazany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slazany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Liptovská Osada',
		'Slovensko',
		48.950719444,
		19.262488888,
		'',
		'Liptovska%20osada-ruzomberok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/liptovska-osada.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Moškovec',
		'Slovensko',
		48.9433,
		18.8292,
		'',
		'Moskovec-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Motyčky',
		'Slovensko',
		48.86055556,
		19.17,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/motycky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vojnatina',
		'Slovensko',
		48.733333,
		22.227778,
		'',
		'Vojnatina-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vojnatina.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Čierna',
		'Slovensko',
		48.430833333,
		22.109166666,
		'',
		'Cierna-trebisov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nový Svet',
		'Slovensko',
		48.214,
		17.479,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Valča',
		'Slovensko',
		49,
		18.85,
		'',
		'Valca-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/valca.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ostrovany',
		'Slovensko',
		49.06222222,
		21.1175,
		'',
		'Ostrovany-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ostrovany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyhne',
		'Slovensko',
		48.504477777,
		18.803194444,
		'',
		'Vyhne-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lužany pri Topli',
		'Slovensko',
		49.121388888,
		21.495,
		'Lu%C5%BEany%20pri%20Topli.jpg',
		'Luzany%20pri%20topli-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/luzany-pri-topli.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pakostov',
		'Slovensko',
		49.091667,
		21.820833,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pakostov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Úbrež',
		'Slovensko',
		48.786111,
		22.125,
		'',
		'Ubrez-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ubrez.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sap',
		'Slovensko',
		47.821944444,
		17.615277777,
		'',
		'Sap-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sap.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vinné',
		'Slovensko',
		48.808333,
		21.966667,
		'Erb%20obce%20Vinn%C3%A9.svg',
		'Vinne-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vinne.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Očová',
		'Slovensko',
		48.6,
		19.28666667,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Makovce',
		'Slovensko',
		49.257777777,
		21.751944444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/makovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kamenica',
		'Slovensko',
		49.19083333,
		20.96111111,
		'',
		'Kamenica-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Prosačov',
		'Slovensko',
		49.043888888,
		21.535833333,
		'',
		'Prosacov-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Turčianske Kľačany',
		'Slovensko',
		49.115833333,
		18.948333333,
		'',
		'Turcianske%20klacany-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Bardejovská Nová Ves',
		'Slovensko',
		49.3031143,
		21.3177277,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tesárske Mlyňany',
		'Slovensko',
		48.35277778,
		18.35833333,
		'',
		'Tesarske%20mlynany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ťapešovo',
		'Slovensko',
		49.379722222,
		19.438333333,
		'',
		'Tapesovo-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tapesovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Soľník',
		'Slovensko',
		49.215277777,
		21.745,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Plavnica',
		'Slovensko',
		49.27444444,
		20.78055556,
		'',
		'Plavnica-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/plavnica.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Staré Hory',
		'Slovensko',
		48.839047222,
		19.114852777,
		'Star%C3%A9%20Hory%20CoA.svg',
		'Stare%20hory-banska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stare-hory.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Paka',
		'Slovensko',
		48.039722222,
		17.407777777,
		'SK%20Velka%20paka%20erb.svg',
		'Velka%20paka-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velka-paka.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Kysucký Lieskovec',
		'Slovensko',
		49.3375,
		18.811388888,
		'',
		'Kysucky%20lieskovec-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kysucky-lieskovec.jpg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Jablonov',
		'Slovensko',
		49.01722222,
		20.71888889,
		'',
		'Jablonov-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ratkovo',
		'Slovensko',
		49.1352,
		19.0859,
		'',
		'Ratkovo-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ratkovo.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Stakčínska Roztoka',
		'Slovensko',
		48.999444444,
		22.280833333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ráztočno',
		'Slovensko',
		48.769444444,
		18.755277777,
		'',
		'Raztocno-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/raztocno.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ružindol',
		'Slovensko',
		48.37277778,
		17.49138889,
		'',
		'Ruzindol-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ruzindol.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Medzev',
		'Slovensko',
		48.71555556,
		20.90277778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-medzev.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Podhoroď',
		'Slovensko',
		48.817777777,
		22.3,
		'',
		'Podhorod-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/podhorod.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nová Lehota',
		'Slovensko',
		48.65833333,
		17.98055556,
		'',
		'Nova%20lehota-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kamenica nad Cirochou',
		'Slovensko',
		48.9325,
		21.99916667,
		'Coat%20of%20arms%20of%20Kamenica%20nad%20Cirochou.png',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kamenica-nad-cirochou.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Radôstka',
		'Slovensko',
		49.32805556,
		18.94194444,
		'',
		'Radostka-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Remeniny',
		'Slovensko',
		49.036111,
		21.55,
		'',
		'Remeniny-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Opatovce',
		'Slovensko',
		48.85944444,
		17.9775,
		'',
		'Opatovce-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Helcmanovce',
		'Slovensko',
		48.83055556,
		20.87222222,
		'',
		'Helcmanovce-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/helcmanovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vasiľov',
		'Slovensko',
		49.35,
		19.383333333,
		'',
		'Vasilov-namestovo-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vasilov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Medzibrodie nad Oravou',
		'Slovensko',
		49.233333333,
		19.35,
		'',
		'Medzibrodie%20nad%20oravou-dolny%20kubin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dulovce',
		'Slovensko',
		47.86666667,
		18.26666667,
		'',
		'Dulovce-komarno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Porostov',
		'Slovensko',
		48.697222,
		22.177778,
		'',
		'Porostov-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ruská Kajňa',
		'Slovensko',
		49.116666666,
		21.8375,
		'',
		'Ruska%20kajna-humenne-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Majcichov',
		'Slovensko',
		48.28777778,
		17.62888889,
		'',
		'Majcichov-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/majcichov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Želmanovce',
		'Slovensko',
		49.1193,
		21.4246,
		'',
		'Zelmanovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zelmanovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Matiašovce',
		'Slovensko',
		49.353888888,
		20.362222222,
		'',
		'Matiasovce-kezmarok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/matiasovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nesluša',
		'Slovensko',
		49.30972222,
		18.74638889,
		'',
		'Neslusa-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľopolie',
		'Slovensko',
		48.99166667,
		21.95277778,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velopolie.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Pichne',
		'Slovensko',
		49.038611,
		22.120833,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pichne.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lackovce',
		'Slovensko',
		48.93888889,
		21.95555556,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lackovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Blažovce',
		'Slovensko',
		48.938333333,
		18.840833333,
		'',
		'Blazovce-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Tisinec',
		'Slovensko',
		49.22,
		21.638333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tisinec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Lenka',
		'Slovensko',
		48.3866,
		20.3475,
		'',
		'Lenka-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Raková',
		'Slovensko',
		49.443,
		18.7345,
		'Coat%20of%20Arms%20of%20Rakov%C3%A1.svg',
		'Rakova-cadca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/rakova.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vladiča',
		'Slovensko',
		49.3,
		21.783333333,
		'Coat%20of%20Arms%20of%20Vladi%C4%8Da.jpg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vladica.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kostoľany nad Hornádom',
		'Slovensko',
		48.795,
		21.241666666,
		'',
		'Kostolany%20nad%20hornadom-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Maškovce',
		'Slovensko',
		49.013888888,
		21.995555555,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vaďovce',
		'Slovensko',
		48.73805556,
		17.72472222,
		'',
		'Vadovce-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vadovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Pinkovce',
		'Slovensko',
		48.606944444,
		22.184722222,
		'',
		'Pinkovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pinkovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Potôčky',
		'Slovensko',
		49.209166666,
		21.716666666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ptičie',
		'Slovensko',
		48.904444444,
		21.960277777,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ostrý Grúň',
		'Slovensko',
		48.563611111,
		18.663055555,
		'',
		'Ostry%20grun-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ostry-grun.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Matysová',
		'Slovensko',
		49.3193,
		20.7516,
		'',
		'Matysova-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/matysova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kaľamenová',
		'Slovensko',
		48.8895,
		18.7761,
		'',
		'Kalamenova-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalamenova.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Richvald',
		'Slovensko',
		49.27638889,
		21.19444444,
		'Coat%20of%20Arms%20of%20Richvald.svg',
		'Richvald-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/richvald.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Mariková',
		'Slovensko',
		49.24611111,
		18.30944444,
		'',
		'Horna%20marikova-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horna-marikova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šambron',
		'Slovensko',
		49.225556,
		20.75,
		'',
		'Sambron-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sambron.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšné Repaše',
		'Slovensko',
		49.0672,
		20.6875,
		'',
		'Vysne%20repase-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Lehota',
		'Slovensko',
		48.838611111,
		19.546111111,
		'',
		'Horna%20lehota-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horna-lehota.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Dubové',
		'Slovensko',
		48.519722222,
		17.562777777,
		'',
		'Horne%20dubove-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-dubove.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Šalov',
		'Slovensko',
		48,
		18.716666666,
		'',
		'Salov-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/salov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Budiš',
		'Slovensko',
		48.874166666,
		18.753333333,
		'Coat%20of%20Arms%20of%20Budi%C5%A1.svg',
		'Budis-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/budis.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Falkušovce',
		'Slovensko',
		48.631111,
		21.841944,
		'',
		'Falkusovce-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/falkusovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Slavkov',
		'Slovensko',
		49.0732,
		20.8529,
		'',
		'Vysny%20slavkov-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-slavkov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Slaná',
		'Slovensko',
		48.785833333,
		20.316666666,
		'',
		'Vysna%20slana-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-slana.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Hunkovce',
		'Slovensko',
		49.35555556,
		21.65888889,
		'Hunkovce%20erb.JPG',
		'Hunkovce-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hunkovce.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Strháre',
		'Slovensko',
		48.2698158,
		19.3629339,
		'',
		'Horne%20strhare-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-strhare.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Lok',
		'Slovensko',
		48.183333333,
		18.466666666,
		'',
		'Lok-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Fričovce',
		'Slovensko',
		49.01666667,
		20.96666667,
		'',
		'Fricovce-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Zlievce',
		'Slovensko',
		48.2,
		19.454444444,
		'',
		'Velke%20zlievce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Pavlová',
		'Slovensko',
		47.901944,
		18.672222,
		'',
		'Pavlova-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/pavlova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Jaslovské Bohunice',
		'Slovensko',
		48.47666667,
		17.64666667,
		'',
		'Jaslovske%20bohunice-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jaslovske-bohunice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Fijaš',
		'Slovensko',
		49.126111,
		21.574167,
		'Fijas%20erb%20obce.jpg',
		'Fijas-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/fijas.jpg'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Záhorce',
		'Slovensko',
		48.111944,
		19.338889,
		'',
		'Zahorce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/zahorce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vlčkovce',
		'Slovensko',
		48.30833333,
		17.65277778,
		'',
		'Vlckovce-trnava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vlckovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšné Ladičkovce',
		'Slovensko',
		49.03752,
		21.89014,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysne-ladickovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Streda',
		'Slovensko',
		48.65666667,
		17.84222222,
		'',
		'Horna%20streda-nove%20mesto%20nad%20vahom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Voznica',
		'Slovensko',
		48.460277777,
		18.698888888,
		'',
		'Voznica-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kostolné Kračany',
		'Slovensko',
		47.983611111,
		17.576666666,
		'CoA%20Egyhazkarcsa.png',
		'Kostolne%20kracany-dunajska%20streda-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kostolne-kracany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Tvarožec',
		'Slovensko',
		49.385277777,
		21.194444444,
		'',
		'Vysny%20tvarozec-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-tvarozec.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišské Jastrabie',
		'Slovensko',
		49.2416,
		20.9093,
		'',
		'Sarisske%20jastrabie-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sarisske-jastrabie.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Valaská',
		'Slovensko',
		48.81277778,
		19.575,
		'',
		'Valaska-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hronská Dúbrava',
		'Slovensko',
		48.5897,
		19.0011,
		'',
		'Hronska%20dubrava-ziar%20nad%20hronom-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horný Vadičov',
		'Slovensko',
		49.26666667,
		18.88333333,
		'',
		'Horny%20vadicov-kysucke%20nove%20mesto-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horny-vadicov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Myšľa',
		'Slovensko',
		48.6339,
		21.3875,
		'',
		'Vysna%20mysla-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-mysla.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Jedľové Kostoľany',
		'Slovensko',
		48.46666667,
		18.5,
		'Jed%20kost%20erb.png',
		'Jedlove%20kostolany-zlate%20moravce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/jedlove-kostolany.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Granč-Petrovce',
		'Slovensko',
		48.996666666,
		20.803333333,
		'',
		'Granc%20petrovce-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Vestenice',
		'Slovensko',
		48.711944444,
		18.431944444,
		'',
		'Horne%20vestenice-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-vestenice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Mirošov',
		'Slovensko',
		49.386388888,
		21.445555555,
		'Vysny%20Mirosov%20erb.jpg',
		'Vysny%20mirosov-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-mirosov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kručov',
		'Slovensko',
		49.1119,
		21.6083,
		'Coat%20of%20arms%20of%20Kru%C4%8Dov.png',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krucov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Pršany',
		'Slovensko',
		48.7,
		19.08333333,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-prsany.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Zelenice',
		'Slovensko',
		48.38333333,
		17.76666667,
		'',
		'Horne%20zelenice-hlohovec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Glabušovce',
		'Slovensko',
		48.152778,
		19.458333,
		'',
		'Glabusovce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/glabusovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Skálnik',
		'Slovensko',
		48.462777777,
		19.965,
		'',
		'Vysny%20skalnik-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-skalnik.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Komárov',
		'Slovensko',
		49.281944444,
		21.351111111,
		'',
		'Komarov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Štitáre',
		'Slovensko',
		48.53333333,
		18.05,
		'',
		'Horne%20stitare-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Obdokovce',
		'Slovensko',
		48.49472222,
		18.04388889,
		'',
		'Horne%20obdokovce-topolcany-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Budmerice',
		'Slovensko',
		48.356388888,
		17.407777777,
		'Coat%20of%20Arms%20of%20Budmerice.svg',
		'Budmerice-pezinok-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/budmerice.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Stebník',
		'Slovensko',
		49.378611,
		21.268333,
		'',
		'Stebnik-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Folkušová',
		'Slovensko',
		48.968888888,
		18.947777777,
		'',
		'Folkusova-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vrchteplá',
		'Slovensko',
		49.13,
		18.562778,
		'',
		'Vrchtepla-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Hámre',
		'Slovensko',
		48.5,
		18.66666667,
		'',
		'Horne%20hamre-zarnovica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Čaj',
		'Slovensko',
		48.6833,
		21.4,
		'',
		'Vysny%20caj-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysny-caj.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nemecká',
		'Slovensko',
		48.810833333,
		19.417222222,
		'',
		'Nemecka-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nemecka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Jedľová',
		'Slovensko',
		49.347777777,
		21.540833333,
		'',
		'Vysna%20jedlova-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-jedlova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vlkanová',
		'Slovensko',
		48.66944444,
		19.14722222,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vlkanova.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Súča',
		'Slovensko',
		48.96666667,
		17.97916667,
		'',
		'Horna%20suca-trencin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Gajary',
		'Slovensko',
		48.466111111,
		16.923888888,
		'',
		'Gajary-malacky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Sveržov',
		'Slovensko',
		49.335556,
		21.157778,
		'',
		'Sverzov-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Revištia',
		'Slovensko',
		48.7423,
		22.0912,
		'',
		'Velke%20revistia-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trsťany',
		'Slovensko',
		48.758333,
		21.405833,
		'',
		'Trstany-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trstany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Drienica',
		'Slovensko',
		49.128889,
		21.108333,
		'',
		'Drienica-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Čierne Pole',
		'Slovensko',
		48.5788,
		22.0784,
		'',
		'Cierne%20pole-michalovce-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/cierne-pole.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Poluvsie',
		'Slovensko',
		48.845,
		18.64111111,
		'',
		'Poluvsie-prievidza-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšné Nemecké',
		'Slovensko',
		48.66111111,
		22.26361111,
		'',
		'Vysne%20nemecke-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysne-nemecke.jpg'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Frička',
		'Slovensko',
		49.4025,
		21.086944,
		'',
		'Fricka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hronské Kľačany',
		'Slovensko',
		48.24,
		18.568333333,
		'',
		'Hronske%20klacany-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenské Ďarmoty',
		'Slovensko',
		48.09166667,
		19.29166667,
		'',
		'Slovenske%20darmoty-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Sitnica',
		'Slovensko',
		49.097222222,
		21.7875,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Poriadie',
		'Slovensko',
		48.77222222,
		17.60944444,
		'',
		'Poriadie-myjava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/poriadie.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rajecká Lesná',
		'Slovensko',
		49.044444444,
		18.635277777,
		'',
		'Rajecka%20lesna-zilina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Breznica',
		'Slovensko',
		49.1087,
		18.2504,
		'',
		'Horna%20breznica-puchov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horna-breznica.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lopašov',
		'Slovensko',
		48.750556,
		17.328333,
		'',
		'Lopasov-skalica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lopasov.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Polianka',
		'Slovensko',
		49.427683333,
		21.352691666,
		'',
		'Vysna%20polianka-bardejov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-polianka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Pleš',
		'Slovensko',
		48.231944444,
		19.751111111,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Lesnica',
		'Slovensko',
		49.4023,
		20.4696,
		'',
		'Lesnica-stara%20lubovna-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kostolná pri Dunaji',
		'Slovensko',
		48.18277778,
		17.43305556,
		'',
		'Kostolna%20pri%20dunaji-senec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Chvalová',
		'Slovensko',
		48.513889,
		20.175278,
		'',
		'Chvalova-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/chvalova.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Biskupice',
		'Slovensko',
		48.25017611,
		19.83432,
		'',
		'Biskupice-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Michalok',
		'Slovensko',
		48.99083333,
		21.6325,
		'',
		'Michalok-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšný Hrušov',
		'Slovensko',
		48.992777777,
		22.011666666,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Saliby',
		'Slovensko',
		48.12444444,
		17.75027778,
		'',
		'Horne%20saliby-galanta-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-saliby.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Horný Lieskov',
		'Slovensko',
		49.065277777,
		18.433055555,
		'',
		'Horny%20lieskov-povazska%20bystrica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rúbaň',
		'Slovensko',
		47.928889,
		18.399444,
		'',
		'Ruban-nove%20zamky-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ruban.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Hrnčiarske Zalužany',
		'Slovensko',
		48.405555555,
		19.870277777,
		'',
		'Hrnciarske%20zaluzany-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hrnciarske-zaluzany.jpg'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Horný Badín',
		'Slovensko',
		48.278333333,
		19.075,
		'',
		'Horny%20badin-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Strehová',
		'Slovensko',
		48.279444444,
		19.428333333,
		'',
		'Horna%20strehova-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Horný Kalník',
		'Slovensko',
		49.033611111,
		18.97,
		'',
		'Horny%20kalnik-martin-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horny-kalnik.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Vagrinec',
		'Slovensko',
		49.313889,
		21.626389,
		'',
		'Vagrinec-svidnik-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vagrinec.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Vyšná Jablonka',
		'Slovensko',
		49.156111111,
		22.099444444,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vysna-jablonka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Fekišovce',
		'Slovensko',
		48.770833,
		22.085,
		'Feki%C5%A1ovceerb.png',
		'Fekisovce-sobrance-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/fekisovce.png'),
		$elm$core$Maybe$Just('medium')),
		A9(
		$author$project$AllPlaces$p,
		'Horné Turovce',
		'Slovensko',
		48.13333333,
		18.95,
		'',
		'Horne%20turovce-levice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horne-turovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Budča',
		'Slovensko',
		48.573888888,
		19.070277777,
		'Bud%C4%8Da%20erb.jpg',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/budca.png'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Fintice',
		'Slovensko',
		49.05222222,
		21.28416667,
		'',
		'Fintice-presov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/fintice.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Horná Štubňa',
		'Slovensko',
		48.824930555,
		18.884230555,
		'',
		'Horna%20stubna-turcianske%20teplice-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/horna-stubna.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Lodina',
		'Slovensko',
		48.859722222,
		21.156666666,
		'',
		'Velka%20lodina-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Muránska Lehota',
		'Slovensko',
		48.72777778,
		20.04722222,
		'',
		'Muranska%20lehota-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/muranska-lehota.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tovarnianska Polianka',
		'Slovensko',
		48.899166666,
		21.7725,
		'',
		'Tovarnianska%20polianka-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tovarnianska-polianka.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká nad Ipľom',
		'Slovensko',
		48.262777777,
		19.618888888,
		'',
		'Velka%20nad%20iplom-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nižný Klátov',
		'Slovensko',
		48.7275,
		21.14222222,
		'',
		'Nizny%20klatov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nizny-klatov.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Kecerovský Lipovec',
		'Slovensko',
		48.85,
		21.43333333,
		'',
		'Kecerovsky%20lipovec-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kecerovsky-lipovec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kaľava',
		'Slovensko',
		48.933333,
		20.866667,
		'',
		'Kalava-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kalava.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Mládzovo',
		'Slovensko',
		48.4375,
		19.704167,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mladzovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Kosihy nad Ipľom',
		'Slovensko',
		48.08333333,
		19.18333333,
		'',
		'Kosihy%20nad%20iplom-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slavoška',
		'Slovensko',
		48.726944,
		20.337778,
		'',
		'Slavoska-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dolinka',
		'Slovensko',
		48.08944444,
		19.1525,
		'',
		'Dolinka-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Trenč',
		'Slovensko',
		48.225,
		19.579167,
		'',
		'Trenc-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Muľa',
		'Slovensko',
		48.192778,
		19.526389,
		'CoA%20Mul%27a.png',
		'Mula-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mula.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tuhár',
		'Slovensko',
		48.427778,
		19.508333,
		'',
		'Tuhar-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tuhar.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kolinovce',
		'Slovensko',
		48.927778,
		20.854444,
		'',
		'Kolinovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kolinovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Širákov',
		'Slovensko',
		48.149166666,
		19.184444444,
		'',
		'Sirakov-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ozdín',
		'Slovensko',
		48.470833,
		19.683333,
		'',
		'Ozdin-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Medovarce',
		'Slovensko',
		48.2325,
		19.001111111,
		'',
		'Medovarce-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/medovarce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Slančík',
		'Slovensko',
		48.66067,
		21.49,
		'',
		'Slancik-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slancik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Sihla',
		'Slovensko',
		48.658333,
		19.647222,
		'',
		'Sihla-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sihla.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Tachty',
		'Slovensko',
		48.1542,
		19.9403,
		'',
		'Tachty-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/tachty.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Detvianska Huta',
		'Slovensko',
		48.566388888,
		19.591388888,
		'',
		'Detvianska%20huta-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/detvianska-huta.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Nové Hony',
		'Slovensko',
		48.36277778,
		19.825,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nove-hony.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Michalová',
		'Slovensko',
		48.7625,
		19.77972222,
		'',
		'Michalova-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/michalova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Korytárky',
		'Slovensko',
		48.547222,
		19.470833,
		'Erb-korytarky.gif',
		'Korytarky-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/korytarky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Lentvora',
		'Slovensko',
		48.373055555,
		19.450833333,
		'',
		'Lentvora-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/lentvora.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Slavec',
		'Slovensko',
		48.586666666,
		20.4675,
		'',
		'Slavec-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slavec.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Nitra nad Ipľom',
		'Slovensko',
		48.318888888,
		19.7725,
		'',
		'Nitra%20nad%20iplom-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Opiná',
		'Slovensko',
		48.85,
		21.425,
		'',
		'Opina-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Rožňavské Bystré',
		'Slovensko',
		48.66666667,
		20.45,
		'',
		'Roznavske%20bystre-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/roznavske-bystre.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Holiša',
		'Slovensko',
		48.308333,
		19.751667,
		'',
		'Holisa-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/holisa.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Mokrá Lúka',
		'Slovensko',
		48.6736,
		20.1491,
		'',
		'Mokra%20luka-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mokra-luka.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Trebušovce',
		'Slovensko',
		48.116111111,
		19.2,
		'',
		'Trebusovce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hincovce',
		'Slovensko',
		48.958333,
		20.725,
		'',
		'Hincovce-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hincovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Voda',
		'Slovensko',
		48.79805556,
		20.67666667,
		'',
		'Stara%20voda-gelnica-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/stara-voda.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ďubákovo',
		'Slovensko',
		48.561111,
		19.733333,
		'',
		'Dubakovo-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubakovo.jpg'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Ružiná',
		'Slovensko',
		48.429167,
		19.55,
		'',
		'Ruzina-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/ruzina.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ratvaj',
		'Slovensko',
		49.1125,
		21.197222,
		'',
		'Ratvaj-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mučín',
		'Slovensko',
		48.244444,
		19.7,
		'',
		'Mucin-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mucin.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Merník',
		'Slovensko',
		48.95,
		21.641667,
		'',
		'Mernik-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/mernik.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Bacúch',
		'Slovensko',
		48.858333,
		19.805556,
		'',
		'Bacuch-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/bacuch.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Klčov',
		'Slovensko',
		49.003333333,
		20.669166666,
		'',
		'Klcov-levoca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Slanská Huta',
		'Slovensko',
		48.598888888,
		21.464444444,
		'',
		'Slanska%20huta-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/slanska-huta.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Uzovský Šalgov',
		'Slovensko',
		49.0903,
		21.0609,
		'',
		'Uzovsky%20salgov-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Jestice',
		'Slovensko',
		48.219,
		20.0532,
		'',
		'Jestice-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Stará Bašta',
		'Slovensko',
		48.1809,
		19.946,
		'',
		'Stara%20basta-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Kotmanová',
		'Slovensko',
		48.483333,
		19.580556,
		'',
		'Kotmanova-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/kotmanova.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Odorín',
		'Slovensko',
		48.933333,
		20.633333,
		'',
		'Odorin-spisska%20nova%20ves-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Janík',
		'Slovensko',
		48.554167,
		20.971389,
		'',
		'Janik-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Cestice',
		'Slovensko',
		48.59277778,
		21.10166667,
		'',
		'Cestice-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Poša',
		'Slovensko',
		48.838611111,
		21.754166666,
		'',
		'Posa-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/posa.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Turcovce',
		'Slovensko',
		49.0527,
		21.8464,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/turcovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Trebejov',
		'Slovensko',
		48.835277777,
		21.219444444,
		'',
		'Trebejov-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/trebejov.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Ráztoka',
		'Slovensko',
		48.819444,
		19.4,
		'',
		'Raztoka-brezno-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/raztoka.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Veľké Straciny',
		'Slovensko',
		48.196388888,
		19.395277777,
		'',
		'Velke%20straciny-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velke-straciny.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šarišské Sokolovce',
		'Slovensko',
		49.105277777,
		21.164166666,
		'',
		'Sarisske%20sokolovce-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Ražňany',
		'Slovensko',
		49.080556,
		21.083333,
		'',
		'Raznany-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/raznany.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Žibritov',
		'Slovensko',
		48.391667,
		18.983333,
		'Erb%20%C5%BDibritov.jpg',
		'Zibritov-krupina-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Krivany',
		'Slovensko',
		49.17,
		20.91416667,
		'SVK%20Krivany%20COA.jpg',
		'Krivany-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/krivany.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Kružno',
		'Slovensko',
		48.4119,
		19.9313,
		'',
		'Kruzno-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Olšovany',
		'Slovensko',
		48.7,
		21.411111,
		'',
		'Olsovany-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/olsovany.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Turčok',
		'Slovensko',
		48.640694444,
		20.148694444,
		'',
		'Turcok-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Meliata',
		'Slovensko',
		48.516667,
		20.333333,
		'',
		'Krivan-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/meliata.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Šuľa',
		'Slovensko',
		48.355556,
		19.408333,
		'',
		'Sula-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Radzovce',
		'Slovensko',
		48.219722222,
		19.828055555,
		'',
		'Radzovce-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radzovce.svg'),
		$elm$core$Maybe$Just('good')),
		A9(
		$author$project$AllPlaces$p,
		'Podrečany',
		'Slovensko',
		48.4038889,
		19.6033334,
		'',
		'Podrecany-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Látky',
		'Slovensko',
		48.58027778,
		19.63388889,
		'',
		'Latky-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/latky.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Šivetice',
		'Slovensko',
		48.581666666,
		20.275833333,
		'',
		'Sivetice-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/sivetice.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Komárovce',
		'Slovensko',
		48.573333333,
		21.12,
		'',
		'Komarovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/komarovce.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Slovenské Kľačany',
		'Slovensko',
		48.264722222,
		19.449444444,
		'',
		'Slovenske%20klacany-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Hubovo',
		'Slovensko',
		48.3991,
		20.3684,
		'',
		'Hubovo-rimavska%20sobota-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/hubovo.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Točnica',
		'Slovensko',
		48.4125,
		19.641667,
		'',
		'Tocnica-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Dúbravy',
		'Slovensko',
		48.5875,
		19.368333,
		'',
		'Dubravy-detva-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/dubravy.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Jakubova Voľa',
		'Slovensko',
		49.131444444,
		21.017944444,
		'',
		'Jakubova%20vola-sabinov-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Mudrovce',
		'Slovensko',
		48.827778,
		21.45,
		'',
		'Mudrovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Vtáčkovce',
		'Slovensko',
		48.841667,
		21.379167,
		'',
		'Vtackovce-kosice%20okolie-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/vtackovce.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Piskorovce',
		'Slovensko',
		49.106111,
		21.731944,
		'',
		'Piskorovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/piskorovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Sečianky',
		'Slovensko',
		48.094444,
		19.076667,
		'',
		'Secianky-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/secianky.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Vlachovo',
		'Slovensko',
		48.771388888,
		20.412777777,
		'',
		'Vlachovo-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Polichno',
		'Slovensko',
		48.405556,
		19.497222,
		'',
		'Polichno-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Radvanovce',
		'Slovensko',
		49.05,
		21.458333,
		'',
		'Radvanovce-vranov%20nad%20toplou-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/radvanovce.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Ľuboreč',
		'Slovensko',
		48.31,
		19.51666667,
		'',
		'Luborec-lucenec-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/luborec.png'),
		$elm$core$Maybe$Just('verylow')),
		A9(
		$author$project$AllPlaces$p,
		'Rochovce',
		'Slovensko',
		48.7025,
		20.3,
		'',
		'Rochovce-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Markuška',
		'Slovensko',
		48.730556,
		20.325,
		'',
		'Markuska-roznava-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/markuska.png'),
		$elm$core$Maybe$Just('low')),
		A9(
		$author$project$AllPlaces$p,
		'Malý Krtíš',
		'Slovensko',
		48.189722222,
		19.353611111,
		'',
		'Maly%20krtis-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Zbudské Dlhé',
		'Slovensko',
		49.075,
		21.961388888,
		'',
		'',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Želovce',
		'Slovensko',
		48.125,
		19.355556,
		'',
		'Zelovce-velky%20krtis-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Nothing,
		$elm$core$Maybe$Just('missing')),
		A9(
		$author$project$AllPlaces$p,
		'Nandraž',
		'Slovensko',
		48.607777777,
		20.186666666,
		'',
		'Nandraz-revuca-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/nandraz.png'),
		$elm$core$Maybe$Just('noisy')),
		A9(
		$author$project$AllPlaces$p,
		'Veľká Ves',
		'Slovensko',
		48.381,
		19.675,
		'',
		'Velka%20ves-poltar-flag.svg',
		$elm$core$Maybe$Just('village'),
		$elm$core$Maybe$Just('media/coats/velka-ves.png'),
		$elm$core$Maybe$Just('verylow'))
	]);
var $elm$core$Basics$compare = _Utils_compare;
var $elm$core$String$endsWith = _String_endsWith;
var $elm$core$Maybe$withDefault = F2(
	function (_default, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return value;
		} else {
			return _default;
		}
	});
var $author$project$Types$isSvgCoat = function (p) {
	return A2(
		$elm$core$String$endsWith,
		'.svg',
		$elm$core$String$toLower(
			A2($elm$core$Maybe$withDefault, p.al, p.bb)));
};
var $author$project$Types$qualityRank = function (p) {
	var _v0 = p.S;
	_v0$5:
	while (true) {
		if (!_v0.$) {
			switch (_v0.a) {
				case 'good':
					return $author$project$Types$isSvgCoat(p) ? 0 : 1;
				case 'medium':
					return 2;
				case 'low':
					return 3;
				case 'verylow':
					return 4;
				case 'noisy':
					return 5;
				default:
					break _v0$5;
			}
		} else {
			break _v0$5;
		}
	}
	return 6;
};
var $author$project$Types$comparePlacesByQuality = F2(
	function (a, b) {
		var _v0 = A2(
			$elm$core$Basics$compare,
			$author$project$Types$qualityRank(a),
			$author$project$Types$qualityRank(b));
		if (_v0 === 1) {
			return A2(
				$elm$core$Basics$compare,
				$author$project$Types$normalizeSlovak(a.T),
				$author$project$Types$normalizeSlovak(b.T));
		} else {
			var other = _v0;
			return other;
		}
	});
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
var $elm$core$List$sortWith = _List_sortWith;
var $author$project$Filter$applyOverrides = F2(
	function (ovs, list) {
		return A2(
			$elm$core$List$sortWith,
			$author$project$Types$comparePlacesByQuality,
			A2(
				$elm$core$List$map,
				function (p) {
					var _v0 = A2($elm$core$Dict$get, p.T, ovs);
					if (!_v0.$) {
						if (_v0.a === 'missing') {
							return _Utils_update(
								p,
								{
									S: $elm$core$Maybe$Just('missing'),
									bb: $elm$core$Maybe$Nothing
								});
						} else {
							var q = _v0.a;
							return _Utils_update(
								p,
								{
									S: $elm$core$Maybe$Just(q)
								});
						}
					} else {
						return p;
					}
				},
				list));
	});
var $author$project$PreseededCities$city = function (c) {
	return {
		S: $elm$core$Maybe$Just('good'),
		a2: $elm$core$Maybe$Nothing,
		al: c.al,
		X: c.X,
		a: $elm$core$Maybe$Just(c.a),
		a9: true,
		ba: c.ba,
		bb: $elm$core$Maybe$Nothing,
		bc: c.bc,
		T: c.T,
		aC: c.aC,
		aM: $elm$core$Maybe$Just('city'),
		bE: $elm$core$Maybe$Just('https://' + ('sk.wikipedia.org' + ('/wiki/' + c.b)))
	};
};
var $author$project$PreseededCities$cities25 = _List_fromArray(
	[
		$author$project$PreseededCities$city(
		{c: 'BA', al: 'Coat of Arms of Bratislava.svg', X: 'Flag of Bratislava.svg', a: 229, ba: 48.1486, bc: 17.1077, T: 'Bratislava', d: '#d32f2f', aC: 'Bratislavský kraj', e: '#ffffff', b: 'Bratislava'}),
		$author$project$PreseededCities$city(
		{c: 'KE', al: 'Coat of Arms of Košice.svg', X: 'Flag of Košice.svg', a: 3250, ba: 48.7164, bc: 21.2611, T: 'Košice', d: '#1565c0', aC: 'Košický kraj', e: '#fbc02d', b: 'Košice'}),
		$author$project$PreseededCities$city(
		{c: 'PO', al: 'Coat of Arms of Prešov.svg', X: 'Flag of Prešov.svg', a: 1938, ba: 48.9984, bc: 21.2339, T: 'Prešov', d: '#c62828', aC: 'Prešovský kraj', e: '#ffffff', b: 'Prešov'}),
		$author$project$PreseededCities$city(
		{c: 'ZA', al: 'Coat of Arms of Žilina.svg', X: 'Flag of Žilina.svg', a: 2875, ba: 49.2231, bc: 18.7394, T: 'Žilina', d: '#2e7d32', aC: 'Žilinský kraj', e: '#fbc02d', b: 'Žilina'}),
		$author$project$PreseededCities$city(
		{c: 'BB', al: 'Coat of Arms of Banská Bystrica.svg', X: 'Flag of Banská Bystrica.svg', a: 89, ba: 48.7395, bc: 19.1535, T: 'Banská Bystrica', d: '#c62828', aC: 'Banskobystrický kraj', e: '#ffffff', b: 'Banská Bystrica'}),
		$author$project$PreseededCities$city(
		{c: 'NR', al: 'Coat of Arms of Nitra.svg', X: 'Flag of Nitra.svg', a: 1621, ba: 48.3069, bc: 18.0864, T: 'Nitra', d: '#1565c0', aC: 'Nitriansky kraj', e: '#ffffff', b: 'Nitra'}),
		$author$project$PreseededCities$city(
		{c: 'TT', al: 'Coat of Arms of Trnava.svg', X: 'Flag of Trnava.svg', a: 2539, ba: 48.3774, bc: 17.5872, T: 'Trnava', d: '#1565c0', aC: 'Trnavský kraj', e: '#fbc02d', b: 'Trnava'}),
		$author$project$PreseededCities$city(
		{c: 'TN', al: 'Coat of Arms of Trenčín.svg', X: 'Flag of Trenčín.svg', a: 2517, ba: 48.8945, bc: 18.0444, T: 'Trenčín', d: '#c62828', aC: 'Trenčiansky kraj', e: '#ffffff', b: 'Trenčín'}),
		$author$project$PreseededCities$city(
		{c: 'MT', al: 'Coat of Arms of Martin.svg', X: 'Flag of Martin.svg', a: 1432, ba: 49.0636, bc: 18.9214, T: 'Martin', d: '#1565c0', aC: 'Žilinský kraj', e: '#ffffff', b: 'Martin_(mesto_na_Slovensku)'}),
		$author$project$PreseededCities$city(
		{c: 'PP', al: 'Coat of Arms of Poprad.svg', X: 'Flag of Poprad.svg', a: 1892, ba: 49.0614, bc: 20.2979, T: 'Poprad', d: '#1565c0', aC: 'Prešovský kraj', e: '#ffffff', b: 'Poprad'}),
		$author$project$PreseededCities$city(
		{c: 'PD', al: 'Coat of Arms of Prievidza.svg', X: 'Flag of Prievidza.svg', a: 1945, ba: 48.7745, bc: 18.6275, T: 'Prievidza', d: '#1565c0', aC: 'Trenčiansky kraj', e: '#fbc02d', b: 'Prievidza'}),
		$author$project$PreseededCities$city(
		{c: 'ZV', al: 'Coat of Arms of Zvolen.svg', X: 'Flag of Zvolen.svg', a: 2856, ba: 48.5744, bc: 19.1532, T: 'Zvolen', d: '#c62828', aC: 'Banskobystrický kraj', e: '#ffffff', b: 'Zvolen'}),
		$author$project$PreseededCities$city(
		{c: 'PB', al: 'Coat of Arms of Považská Bystrica.svg', X: 'Flag of Považská Bystrica.svg', a: 1906, ba: 49.1215, bc: 18.4217, T: 'Považská Bystrica', d: '#1565c0', aC: 'Trenčiansky kraj', e: '#ffffff', b: 'Považská Bystrica'}),
		$author$project$PreseededCities$city(
		{c: 'MI', al: 'Coat of Arms of Michalovce.svg', X: 'Flag of Michalovce.svg', a: 1471, ba: 48.7543, bc: 21.9195, T: 'Michalovce', d: '#1565c0', aC: 'Košický kraj', e: '#fbc02d', b: 'Michalovce'}),
		$author$project$PreseededCities$city(
		{c: 'NZ', al: 'Coat of Arms of Nové Zámky.svg', X: 'Flag of Nové Zámky.svg', a: 1665, ba: 47.9854, bc: 18.1619, T: 'Nové Zámky', d: '#c62828', aC: 'Nitriansky kraj', e: '#ffffff', b: 'Nové Zámky'}),
		$author$project$PreseededCities$city(
		{c: 'KN', al: 'Coat of Arms of Komárno.svg', X: 'Flag of Komárno.svg', a: 1094, ba: 47.7636, bc: 18.1226, T: 'Komárno', d: '#c62828', aC: 'Nitriansky kraj', e: '#fbc02d', b: 'Komárno'}),
		$author$project$PreseededCities$city(
		{c: 'LV', al: 'Coat of Arms of Levice.svg', X: 'Flag of Léva (1941).svg', a: 1272, ba: 48.2156, bc: 18.6071, T: 'Levice', d: '#c62828', aC: 'Nitriansky kraj', e: '#ffffff', b: 'Levice_(Slovensko)'}),
		$author$project$PreseededCities$city(
		{c: 'BJ', al: 'Coat of Arms of Bardejov.svg', X: 'Flag of Bardejov.svg', a: 105, ba: 49.2918, bc: 21.2727, T: 'Bardejov', d: '#1565c0', aC: 'Prešovský kraj', e: '#fbc02d', b: 'Bardejov'}),
		$author$project$PreseededCities$city(
		{c: 'LM', al: 'Coat of Arms of Liptovský Mikuláš.svg', X: 'Flag of Liptovský Mikuláš.svg', a: 1308, ba: 49.0806, bc: 19.6222, T: 'Liptovský Mikuláš', d: '#1565c0', aC: 'Žilinský kraj', e: '#ffffff', b: 'Liptovský Mikuláš'}),
		$author$project$PreseededCities$city(
		{c: 'RK', al: 'Coat of Arms of Ružomberok.svg', X: 'Flag of Ružomberok.svg', a: 2075, ba: 49.0748, bc: 19.3075, T: 'Ružomberok', d: '#c62828', aC: 'Žilinský kraj', e: '#ffffff', b: 'Ružomberok'}),
		$author$project$PreseededCities$city(
		{c: 'TO', al: 'Coat of Arms of Topoľčany.svg', X: 'Flag of Topoľčany.svg', a: 2495, ba: 48.5636, bc: 18.1671, T: 'Topoľčany', d: '#c62828', aC: 'Nitriansky kraj', e: '#fbc02d', b: 'Topoľčany'})
	]);
var $elm$json$Json$Decode$decodeValue = _Json_run;
var $author$project$Types$defaultPlace = $author$project$Types$Place('Bratislava')('Bratislavský kraj')(48.1486)(17.1077)('Coat of Arms of Bratislava.svg')('Flag of Bratislava.svg')($elm$core$Maybe$Nothing)(true)(
	$elm$core$Maybe$Just('city'))($elm$core$Maybe$Nothing)($elm$core$Maybe$Nothing)(
	$elm$core$Maybe$Just(229))(
	$elm$core$Maybe$Just('good'));
var $elm$core$Dict$RBEmpty_elm_builtin = {$: -2};
var $elm$core$Dict$empty = $elm$core$Dict$RBEmpty_elm_builtin;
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
var $elm$json$Json$Decode$keyValuePairs = _Json_decodeKeyValuePairs;
var $elm$json$Json$Decode$dict = function (decoder) {
	return A2(
		$elm$json$Json$Decode$map,
		$elm$core$Dict$fromList,
		$elm$json$Json$Decode$keyValuePairs(decoder));
};
var $elm$core$Set$Set_elm_builtin = $elm$core$Basics$identity;
var $elm$core$Set$empty = $elm$core$Dict$empty;
var $author$project$Registry$empty = {K: $elm$core$Dict$empty, bp: _List_Nil};
var $author$project$Registry$tierRank = function (p) {
	var _v0 = p.aM;
	_v0$2:
	while (true) {
		if (!_v0.$) {
			switch (_v0.a) {
				case 'city':
					return 0;
				case 'town':
					return 1;
				default:
					break _v0$2;
			}
		} else {
			break _v0$2;
		}
	}
	return p.a9 ? 0 : 2;
};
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
var $author$project$Registry$mergePlaces = F2(
	function (incoming, reg) {
		var step = F2(
			function (p, acc) {
				var key = $elm$core$String$toLower(
					$elm$core$String$trim(p.T));
				return A3($elm$core$Dict$insert, key, p, acc);
			});
		var updatedDict = A3($elm$core$List$foldl, step, reg.K, incoming);
		var sorted = A2(
			$elm$core$List$sortWith,
			F2(
				function (a, b) {
					var _v0 = A2(
						$elm$core$Basics$compare,
						$author$project$Registry$tierRank(a),
						$author$project$Registry$tierRank(b));
					if (_v0 === 1) {
						return A2($elm$core$Basics$compare, a.T, b.T);
					} else {
						var ord = _v0;
						return ord;
					}
				}),
			$elm$core$Dict$values(updatedDict));
		return {K: updatedDict, bp: sorted};
	});
var $author$project$Registry$fromPlaces = function (places) {
	return A2($author$project$Registry$mergePlaces, places, $author$project$Registry$empty);
};
var $elm$core$List$head = function (list) {
	if (list.b) {
		var x = list.a;
		var xs = list.b;
		return $elm$core$Maybe$Just(x);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Main$GotErb = F2(
	function (a, b) {
		return {$: 8, a: a, b: b};
	});
var $author$project$Main$GotFlag = F2(
	function (a, b) {
		return {$: 9, a: a, b: b};
	});
var $author$project$Main$GotWiki = F3(
	function (a, b, c) {
		return {$: 10, a: a, b: b, c: c};
	});
var $author$project$Types$Loading = {$: 0};
var $elm$core$Platform$Cmd$batch = _Platform_batch;
var $elm$core$String$cons = _String_cons;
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
var $elm$core$Char$toUpper = _Char_toUpper;
var $author$project$DiscoveryRules$capitalize = function (s) {
	return A2(
		$elm$core$Maybe$withDefault,
		s,
		A2(
			$elm$core$Maybe$map,
			function (_v0) {
				var c = _v0.a;
				var r = _v0.b;
				return A2(
					$elm$core$String$cons,
					$elm$core$Char$toUpper(c),
					r);
			},
			$elm$core$String$uncons(s)));
};
var $author$project$DiscoveryRules$cleanFile = function (f) {
	var _v0 = $elm$core$String$trim(f);
	if (_v0 === '') {
		return _List_Nil;
	} else {
		var t = _v0;
		return _List_fromArray(
			[
				A2($elm$core$String$startsWith, 'File:', t) ? A2($elm$core$String$dropLeft, 5, t) : t
			]);
	}
};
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
var $author$project$DiscoveryRules$dedupe = A2(
	$elm$core$List$foldl,
	F2(
		function (x, acc) {
			return A2($elm$core$List$member, x, acc) ? acc : _Utils_ap(
				acc,
				_List_fromArray(
					[x]));
		}),
	_List_Nil);
var $elm$core$Maybe$andThen = F2(
	function (callback, maybeValue) {
		if (!maybeValue.$) {
			var value = maybeValue.a;
			return callback(value);
		} else {
			return $elm$core$Maybe$Nothing;
		}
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
var $elm$core$List$concatMap = F2(
	function (f, list) {
		return $elm$core$List$concat(
			A2($elm$core$List$map, f, list));
	});
var $author$project$DiscoveryRules$extractOrigin = function (url) {
	var _v0 = A2($elm$core$String$split, '/', url);
	if (((_v0.b && _v0.b.b) && (_v0.b.a === '')) && _v0.b.b.b) {
		var p = _v0.a;
		var _v1 = _v0.b;
		var _v2 = _v1.b;
		var h = _v2.a;
		return ((p === 'http:') || (p === 'https:')) ? (p + ('//' + h)) : '';
	} else {
		return '';
	}
};
var $author$project$DiscoveryRules$homepageUrls = F2(
	function (kind, maybeSite) {
		var _v0 = A2(
			$elm$core$Maybe$andThen,
			function (o) {
				return (o === '') ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(o);
			},
			A2($elm$core$Maybe$map, $author$project$DiscoveryRules$extractOrigin, maybeSite));
		if (_v0.$ === 1) {
			return _List_Nil;
		} else {
			var origin = _v0.a;
			var host = A3(
				$elm$core$String$replace,
				'http://',
				'',
				A3($elm$core$String$replace, 'https://', '', origin));
			var bare = A2($elm$core$String$startsWith, 'www.', host) ? A2($elm$core$String$dropLeft, 4, host) : host;
			var slug = A2(
				$elm$core$Maybe$withDefault,
				bare,
				$elm$core$List$head(
					A2($elm$core$String$split, '.', bare)));
			var lego = A2(
				$elm$core$List$map,
				function (h) {
					return origin + ('/skins/' + (h + '_lego2/images/'));
				},
				_List_fromArray(
					[host, bare, slug]));
			return (kind === 'coa') ? _Utils_ap(
				A2(
					$elm$core$List$concatMap,
					function (p) {
						return _List_fromArray(
							[p + 'crest.svg', p + 'crest.png']);
					},
					lego),
				_List_fromArray(
					[origin + ('/skins/' + (slug + '_lego/images/crest.png')), origin + '/images/erb.svg', origin + '/images/erb.png', origin + '/images/crest.svg', origin + '/images/crest.png'])) : _List_fromArray(
				[origin + ('/skins/' + (host + '_lego2/images/flag.svg')), origin + ('/skins/' + (host + '_lego2/images/flag.png')), origin + '/images/vlajka.svg', origin + '/images/vlajka.png']);
		}
	});
var $author$project$DiscoveryRules$wikiTitleCandidates = function (t) {
	var v = A2($elm$core$String$startsWith, 'Okres ', t.aC) ? _List_fromArray(
		[
			t.T + (' (' + ($elm$core$String$toLower(t.aC) + ')'))
		]) : _List_Nil;
	return $author$project$DiscoveryRules$dedupe(
		_Utils_ap(
			v,
			_List_fromArray(
				[t.T])));
};
var $author$project$DiscoveryRules$coatPlan = function (t) {
	var cap = $author$project$DiscoveryRules$capitalize(
		$author$project$Types$normalizeSlovak(t.T));
	var commons = _Utils_ap(
		$author$project$DiscoveryRules$cleanFile(t.al),
		_List_fromArray(
			['Coat of Arms of ' + (t.T + '.svg'), 'Coat of arms of ' + (t.T + '.svg'), 'Coat of Arms of ' + (t.T + '.png'), 'Coat of arms of ' + (t.T + '.png'), 'Coat of arms of ' + (t.T + ', Slovakia.svg'), 'Coa Slovakia Town ' + (cap + '.svg'), 'Coa Slovakia Village ' + (cap + '.svg'), 'SVK ' + (t.T + ' COA.svg'), 'SVK ' + (t.T + ' COA.png'), 'Erb ' + (t.T + '.svg'), 'Erb ' + (t.T + '.png'), t.T + ' erb.svg', t.T + ' erb.png']));
	return {
		ah: $author$project$DiscoveryRules$dedupe(commons),
		V: A2($author$project$DiscoveryRules$homepageUrls, 'coa', t.bv),
		ae: $author$project$DiscoveryRules$wikiTitleCandidates(t)
	};
};
var $elm$json$Json$Decode$andThen = _Json_andThen;
var $elm$json$Json$Decode$field = _Json_decodeField;
var $elm$json$Json$Decode$at = F2(
	function (fields, decoder) {
		return A3($elm$core$List$foldr, $elm$json$Json$Decode$field, decoder, fields);
	});
var $elm$json$Json$Decode$decodeString = _Json_runOnString;
var $elm$http$Http$BadStatus_ = F2(
	function (a, b) {
		return {$: 3, a: a, b: b};
	});
var $elm$http$Http$BadUrl_ = function (a) {
	return {$: 0, a: a};
};
var $elm$http$Http$GoodStatus_ = F2(
	function (a, b) {
		return {$: 4, a: a, b: b};
	});
var $elm$http$Http$NetworkError_ = {$: 2};
var $elm$http$Http$Receiving = function (a) {
	return {$: 1, a: a};
};
var $elm$http$Http$Sending = function (a) {
	return {$: 0, a: a};
};
var $elm$http$Http$Timeout_ = {$: 1};
var $elm$core$Maybe$isJust = function (maybe) {
	if (!maybe.$) {
		return true;
	} else {
		return false;
	}
};
var $elm$core$Platform$sendToSelf = _Platform_sendToSelf;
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
var $elm$core$Basics$composeR = F3(
	function (f, g, x) {
		return g(
			f(x));
	});
var $elm$http$Http$expectStringResponse = F2(
	function (toMsg, toResult) {
		return A3(
			_Http_expect,
			'',
			$elm$core$Basics$identity,
			A2($elm$core$Basics$composeR, toResult, toMsg));
	});
var $elm$core$Result$mapError = F2(
	function (f, result) {
		if (!result.$) {
			var v = result.a;
			return $elm$core$Result$Ok(v);
		} else {
			var e = result.a;
			return $elm$core$Result$Err(
				f(e));
		}
	});
var $elm$http$Http$BadBody = function (a) {
	return {$: 4, a: a};
};
var $elm$http$Http$BadStatus = function (a) {
	return {$: 3, a: a};
};
var $elm$http$Http$BadUrl = function (a) {
	return {$: 0, a: a};
};
var $elm$http$Http$NetworkError = {$: 2};
var $elm$http$Http$Timeout = {$: 1};
var $elm$http$Http$resolve = F2(
	function (toResult, response) {
		switch (response.$) {
			case 0:
				var url = response.a;
				return $elm$core$Result$Err(
					$elm$http$Http$BadUrl(url));
			case 1:
				return $elm$core$Result$Err($elm$http$Http$Timeout);
			case 2:
				return $elm$core$Result$Err($elm$http$Http$NetworkError);
			case 3:
				var metadata = response.a;
				return $elm$core$Result$Err(
					$elm$http$Http$BadStatus(metadata.bw));
			default:
				var body = response.b;
				return A2(
					$elm$core$Result$mapError,
					$elm$http$Http$BadBody,
					toResult(body));
		}
	});
var $elm$http$Http$expectJson = F2(
	function (toMsg, decoder) {
		return A2(
			$elm$http$Http$expectStringResponse,
			toMsg,
			$elm$http$Http$resolve(
				function (string) {
					return A2(
						$elm$core$Result$mapError,
						$elm$json$Json$Decode$errorToString,
						A2($elm$json$Json$Decode$decodeString, decoder, string));
				}));
	});
var $elm$json$Json$Decode$fail = _Json_fail;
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
var $elm$http$Http$emptyBody = _Http_emptyBody;
var $elm$http$Http$Request = function (a) {
	return {$: 1, a: a};
};
var $elm$http$Http$State = F2(
	function (reqs, subs) {
		return {aE: reqs, aK: subs};
	});
var $elm$http$Http$init = $elm$core$Task$succeed(
	A2($elm$http$Http$State, $elm$core$Dict$empty, _List_Nil));
var $elm$core$Process$kill = _Scheduler_kill;
var $elm$core$Process$spawn = _Scheduler_spawn;
var $elm$http$Http$updateReqs = F3(
	function (router, cmds, reqs) {
		updateReqs:
		while (true) {
			if (!cmds.b) {
				return $elm$core$Task$succeed(reqs);
			} else {
				var cmd = cmds.a;
				var otherCmds = cmds.b;
				if (!cmd.$) {
					var tracker = cmd.a;
					var _v2 = A2($elm$core$Dict$get, tracker, reqs);
					if (_v2.$ === 1) {
						var $temp$router = router,
							$temp$cmds = otherCmds,
							$temp$reqs = reqs;
						router = $temp$router;
						cmds = $temp$cmds;
						reqs = $temp$reqs;
						continue updateReqs;
					} else {
						var pid = _v2.a;
						return A2(
							$elm$core$Task$andThen,
							function (_v3) {
								return A3(
									$elm$http$Http$updateReqs,
									router,
									otherCmds,
									A2($elm$core$Dict$remove, tracker, reqs));
							},
							$elm$core$Process$kill(pid));
					}
				} else {
					var req = cmd.a;
					return A2(
						$elm$core$Task$andThen,
						function (pid) {
							var _v4 = req.aN;
							if (_v4.$ === 1) {
								return A3($elm$http$Http$updateReqs, router, otherCmds, reqs);
							} else {
								var tracker = _v4.a;
								return A3(
									$elm$http$Http$updateReqs,
									router,
									otherCmds,
									A3($elm$core$Dict$insert, tracker, pid, reqs));
							}
						},
						$elm$core$Process$spawn(
							A3(
								_Http_toTask,
								router,
								$elm$core$Platform$sendToApp(router),
								req)));
				}
			}
		}
	});
var $elm$http$Http$onEffects = F4(
	function (router, cmds, subs, state) {
		return A2(
			$elm$core$Task$andThen,
			function (reqs) {
				return $elm$core$Task$succeed(
					A2($elm$http$Http$State, reqs, subs));
			},
			A3($elm$http$Http$updateReqs, router, cmds, state.aE));
	});
var $elm$http$Http$maybeSend = F4(
	function (router, desiredTracker, progress, _v0) {
		var actualTracker = _v0.a;
		var toMsg = _v0.b;
		return _Utils_eq(desiredTracker, actualTracker) ? $elm$core$Maybe$Just(
			A2(
				$elm$core$Platform$sendToApp,
				router,
				toMsg(progress))) : $elm$core$Maybe$Nothing;
	});
var $elm$http$Http$onSelfMsg = F3(
	function (router, _v0, state) {
		var tracker = _v0.a;
		var progress = _v0.b;
		return A2(
			$elm$core$Task$andThen,
			function (_v1) {
				return $elm$core$Task$succeed(state);
			},
			$elm$core$Task$sequence(
				A2(
					$elm$core$List$filterMap,
					A3($elm$http$Http$maybeSend, router, tracker, progress),
					state.aK)));
	});
var $elm$http$Http$Cancel = function (a) {
	return {$: 0, a: a};
};
var $elm$http$Http$cmdMap = F2(
	function (func, cmd) {
		if (!cmd.$) {
			var tracker = cmd.a;
			return $elm$http$Http$Cancel(tracker);
		} else {
			var r = cmd.a;
			return $elm$http$Http$Request(
				{
					aT: r.aT,
					aV: r.aV,
					W: A2(_Http_mapExpect, func, r.W),
					an: r.an,
					be: r.be,
					bA: r.bA,
					aN: r.aN,
					ad: r.ad
				});
		}
	});
var $elm$http$Http$MySub = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$http$Http$subMap = F2(
	function (func, _v0) {
		var tracker = _v0.a;
		var toMsg = _v0.b;
		return A2(
			$elm$http$Http$MySub,
			tracker,
			A2($elm$core$Basics$composeR, toMsg, func));
	});
_Platform_effectManagers['Http'] = _Platform_createManager($elm$http$Http$init, $elm$http$Http$onEffects, $elm$http$Http$onSelfMsg, $elm$http$Http$cmdMap, $elm$http$Http$subMap);
var $elm$http$Http$command = _Platform_leaf('Http');
var $elm$http$Http$subscription = _Platform_leaf('Http');
var $elm$http$Http$request = function (r) {
	return $elm$http$Http$command(
		$elm$http$Http$Request(
			{aT: false, aV: r.aV, W: r.W, an: r.an, be: r.be, bA: r.bA, aN: r.aN, ad: r.ad}));
};
var $elm$http$Http$get = function (r) {
	return $elm$http$Http$request(
		{aV: $elm$http$Http$emptyBody, W: r.W, an: _List_Nil, be: 'GET', bA: $elm$core$Maybe$Nothing, aN: $elm$core$Maybe$Nothing, ad: r.ad});
};
var $elm$json$Json$Decode$index = _Json_decodeIndex;
var $elm$json$Json$Decode$oneOf = _Json_oneOf;
var $elm$json$Json$Decode$string = _Json_decodeString;
var $author$project$Api$pageImageUrlDecoder = $elm$json$Json$Decode$oneOf(
	_List_fromArray(
		[
			A2(
			$elm$json$Json$Decode$map,
			$elm$core$Maybe$Just,
			A2(
				$elm$json$Json$Decode$at,
				_List_fromArray(
					['imageinfo']),
				A2(
					$elm$json$Json$Decode$index,
					0,
					A2($elm$json$Json$Decode$field, 'url', $elm$json$Json$Decode$string)))),
			$elm$json$Json$Decode$succeed($elm$core$Maybe$Nothing)
		]));
var $elm$url$Url$percentEncode = _Url_percentEncode;
var $author$project$Api$commonsBatchQuery = F2(
	function (toMsg, titles) {
		var url = 'https://' + ('commons.wikimedia.org' + ('/w/api.php?action=query&redirects=1&prop=imageinfo&iiprop=url&format=json&origin=*&titles=' + $elm$url$Url$percentEncode(
			A2($elm$core$String$join, '|', titles))));
		return $elm$http$Http$get(
			{
				W: A2(
					$elm$http$Http$expectJson,
					toMsg,
					A2(
						$elm$json$Json$Decode$andThen,
						function (pages) {
							var urls = A2(
								$elm$core$List$filterMap,
								$elm$core$Basics$identity,
								$elm$core$Dict$values(pages));
							var _v0 = $elm$core$List$head(urls);
							if (!_v0.$) {
								var foundUrl = _v0.a;
								return $elm$json$Json$Decode$succeed(foundUrl);
							} else {
								return $elm$json$Json$Decode$fail('No image found on Commons');
							}
						},
						A2(
							$elm$json$Json$Decode$at,
							_List_fromArray(
								['query', 'pages']),
							$elm$json$Json$Decode$dict($author$project$Api$pageImageUrlDecoder)))),
				ad: url
			});
	});
var $author$project$Api$toTarget = function (p) {
	return {al: p.al, X: p.X, T: p.T, aC: p.aC, bv: $elm$core$Maybe$Nothing};
};
var $author$project$Api$fetchCoatFromCommons = F2(
	function (toMsg, p) {
		var plan = $author$project$DiscoveryRules$coatPlan(
			$author$project$Api$toTarget(p));
		var titles = A2(
			$elm$core$List$map,
			function (f) {
				return 'File:' + f;
			},
			plan.ah);
		return A2($author$project$Api$commonsBatchQuery, toMsg, titles);
	});
var $elm$core$Basics$neq = _Utils_notEqual;
var $author$project$Api$fetchCoatOfArms = F2(
	function (toMsg, p) {
		var _v0 = p.bb;
		if (!_v0.$) {
			var resolvedUrl = _v0.a;
			return (resolvedUrl !== '') ? A2(
				$elm$core$Task$perform,
				toMsg,
				$elm$core$Task$succeed(
					$elm$core$Result$Ok(resolvedUrl))) : A2($author$project$Api$fetchCoatFromCommons, toMsg, p);
		} else {
			return A2($author$project$Api$fetchCoatFromCommons, toMsg, p);
		}
	});
var $author$project$DiscoveryRules$flagPlan = function (t) {
	var slug = A3(
		$elm$core$String$replace,
		' ',
		'-',
		$author$project$Types$normalizeSlovak(t.T));
	var commons = _Utils_ap(
		$author$project$DiscoveryRules$cleanFile(t.X),
		_List_fromArray(
			['Flag of ' + (t.T + '.svg'), 'Flag of ' + (t.T + '.png'), t.T + ('-' + (slug + '-flag.svg')), 'Vlajka ' + (t.T + '.svg'), 'Vlajka ' + (t.T + '.png')]));
	return {
		ah: $author$project$DiscoveryRules$dedupe(commons),
		V: A2($author$project$DiscoveryRules$homepageUrls, 'flag', t.bv),
		ae: $author$project$DiscoveryRules$wikiTitleCandidates(t)
	};
};
var $author$project$Api$fetchFlag = F2(
	function (toMsg, p) {
		var plan = $author$project$DiscoveryRules$flagPlan(
			$author$project$Api$toTarget(p));
		var titles = A2(
			$elm$core$List$map,
			function (f) {
				return 'File:' + f;
			},
			plan.ah);
		return A2($author$project$Api$commonsBatchQuery, toMsg, titles);
	});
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
var $author$project$Types$WikiInfo = F2(
	function (pageUrl, intro) {
		return {a8: intro, bq: pageUrl};
	});
var $author$project$Api$wikiSummaryDecoder = A3(
	$elm$json$Json$Decode$map2,
	$author$project$Types$WikiInfo,
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2(
				$elm$json$Json$Decode$at,
				_List_fromArray(
					['content_urls', 'desktop', 'page']),
				$elm$json$Json$Decode$string),
				$elm$json$Json$Decode$succeed('')
			])),
	$elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$field, 'extract', $elm$json$Json$Decode$string),
				$elm$json$Json$Decode$succeed('')
			])));
var $author$project$Api$fetchWikiByTitle = F2(
	function (toMsg, title) {
		var url = 'https://' + ('sk.wikipedia.org' + ('/api/rest_v1/page/summary/' + $elm$url$Url$percentEncode(
			A3($elm$core$String$replace, ' ', '_', title))));
		return $elm$http$Http$get(
			{
				W: A2($elm$http$Http$expectJson, toMsg, $author$project$Api$wikiSummaryDecoder),
				ad: url
			});
	});
var $elm$url$Url$percentDecode = _Url_percentDecode;
var $author$project$Api$fetchWikiSummary = F2(
	function (toMsg, p) {
		var slug = function () {
			var _v0 = p.bE;
			if (!_v0.$) {
				var u = _v0.a;
				return A2(
					$elm$core$Maybe$withDefault,
					p.T,
					A2(
						$elm$core$Maybe$andThen,
						$elm$url$Url$percentDecode,
						$elm$core$List$head(
							A2(
								$elm$core$List$drop,
								1,
								A2($elm$core$String$split, '/wiki/', u)))));
			} else {
				return p.T;
			}
		}();
		return A2($author$project$Api$fetchWikiByTitle, toMsg, slug);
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
var $elm$core$Platform$Cmd$none = $elm$core$Platform$Cmd$batch(_List_Nil);
var $author$project$Media$loadSelectedMedia = F5(
	function (gotErb, gotFlag, gotWiki, p, model) {
		var wikiCmd = A2($elm$core$Dict$member, p.T, model.z) ? $elm$core$Platform$Cmd$none : A2($author$project$Api$fetchWikiSummary, gotWiki, p);
		var _v0 = function () {
			var _v1 = A2($elm$core$Dict$get, p.T, model.o);
			_v1$2:
			while (true) {
				if (!_v1.$) {
					switch (_v1.a.$) {
						case 1:
							return _Utils_Tuple2(model.o, $elm$core$Platform$Cmd$none);
						case 2:
							return _Utils_Tuple2(model.o, $elm$core$Platform$Cmd$none);
						default:
							break _v1$2;
					}
				} else {
					break _v1$2;
				}
			}
			return _Utils_Tuple2(
				A3($elm$core$Dict$insert, p.T, $author$project$Types$Loading, model.o),
				A2($author$project$Api$fetchFlag, gotFlag, p));
		}();
		var flagCache = _v0.a;
		var flagCmd = _v0.b;
		var _v2 = function () {
			var _v3 = A2($elm$core$Dict$get, p.T, model.l);
			if ((!_v3.$) && (_v3.a.$ === 1)) {
				return _Utils_Tuple2(model.l, $elm$core$Platform$Cmd$none);
			} else {
				return _Utils_Tuple2(
					A3($elm$core$Dict$insert, p.T, $author$project$Types$Loading, model.l),
					A2($author$project$Api$fetchCoatOfArms, gotErb, p));
			}
		}();
		var erbCache = _v2.a;
		var erbCmd = _v2.b;
		return _Utils_Tuple2(
			_Utils_update(
				model,
				{l: erbCache, o: flagCache, x: p}),
			$elm$core$Platform$Cmd$batch(
				_List_fromArray(
					[erbCmd, flagCmd, wikiCmd])));
	});
var $author$project$Main$selectPlace = F2(
	function (p, model) {
		return A5(
			$author$project$Media$loadSelectedMedia,
			$author$project$Main$GotErb(p.T),
			$author$project$Main$GotFlag(p.T),
			A2($author$project$Main$GotWiki, p.T, true),
			p,
			model);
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
var $author$project$Main$init = function (flags) {
	var ovs = A2(
		$elm$core$Result$withDefault,
		$elm$core$Dict$empty,
		A2(
			$elm$json$Json$Decode$decodeValue,
			$elm$json$Json$Decode$dict($elm$json$Json$Decode$string),
			flags));
	var places = A2(
		$author$project$Filter$applyOverrides,
		ovs,
		A2(
			$author$project$Registry$mergePlaces,
			$author$project$PreseededCities$cities25,
			$author$project$Registry$fromPlaces($author$project$AllPlaces$allPlaces)).bp);
	var sel = A2(
		$elm$core$Maybe$withDefault,
		A2(
			$elm$core$Maybe$withDefault,
			$author$project$Types$defaultPlace,
			$elm$core$List$head(places)),
		$elm$core$List$head(
			A2(
				$elm$core$List$filter,
				function (p) {
					return p.T === 'Banská Bystrica';
				},
				places)));
	return A2(
		$author$project$Main$selectPlace,
		sel,
		{l: $elm$core$Dict$empty, o: $elm$core$Dict$empty, L: $elm$core$Maybe$Nothing, ar: 2, F: false, N: ovs, aw: places, bt: '', x: sel, U: $elm$core$Set$empty, z: $elm$core$Dict$empty});
};
var $elm$json$Json$Decode$maybe = function (decoder) {
	return $elm$json$Json$Decode$oneOf(
		_List_fromArray(
			[
				A2($elm$json$Json$Decode$map, $elm$core$Maybe$Just, decoder),
				$elm$json$Json$Decode$succeed($elm$core$Maybe$Nothing)
			]));
};
var $elm$core$Basics$negate = function (n) {
	return -n;
};
var $elm$core$Tuple$pair = F2(
	function (a, b) {
		return _Utils_Tuple2(a, b);
	});
var $author$project$Filter$keyDecoder = function (msgs) {
	return A2(
		$elm$json$Json$Decode$andThen,
		function (_v0) {
			var key = _v0.a;
			var tag = _v0.b;
			return (_Utils_eq(
				tag,
				$elm$core$Maybe$Just('INPUT')) || _Utils_eq(
				tag,
				$elm$core$Maybe$Just('TEXTAREA'))) ? $elm$json$Json$Decode$fail('ignore input') : ((key === 'ArrowLeft') ? $elm$json$Json$Decode$succeed(
				msgs.aJ(-1)) : ((key === 'ArrowRight') ? $elm$json$Json$Decode$succeed(
				msgs.aJ(1)) : ((key === '1') ? $elm$json$Json$Decode$succeed(
				msgs.G('good')) : ((key === '2') ? $elm$json$Json$Decode$succeed(
				msgs.G('medium')) : ((key === '3') ? $elm$json$Json$Decode$succeed(
				msgs.G('low')) : ((key === '4') ? $elm$json$Json$Decode$succeed(
				msgs.G('verylow')) : ((key === '5') ? $elm$json$Json$Decode$succeed(
				msgs.G('noisy')) : ((key === '6') ? $elm$json$Json$Decode$succeed(
				msgs.G('missing')) : ((key === '0') ? $elm$json$Json$Decode$succeed(msgs.aY) : (((key === 'v') || (key === 'V')) ? $elm$json$Json$Decode$succeed(msgs.aZ) : $elm$json$Json$Decode$fail('other key')))))))))));
		},
		A3(
			$elm$json$Json$Decode$map2,
			$elm$core$Tuple$pair,
			A2($elm$json$Json$Decode$field, 'key', $elm$json$Json$Decode$string),
			$elm$json$Json$Decode$maybe(
				A2(
					$elm$json$Json$Decode$at,
					_List_fromArray(
						['target', 'tagName']),
					$elm$json$Json$Decode$string))));
};
var $elm$browser$Browser$Events$Document = 0;
var $elm$browser$Browser$Events$MySub = F3(
	function (a, b, c) {
		return {$: 0, a: a, b: b, c: c};
	});
var $elm$browser$Browser$Events$State = F2(
	function (subs, pids) {
		return {av: pids, aK: subs};
	});
var $elm$browser$Browser$Events$init = $elm$core$Task$succeed(
	A2($elm$browser$Browser$Events$State, _List_Nil, $elm$core$Dict$empty));
var $elm$browser$Browser$Events$nodeToKey = function (node) {
	if (!node) {
		return 'd_';
	} else {
		return 'w_';
	}
};
var $elm$browser$Browser$Events$addKey = function (sub) {
	var node = sub.a;
	var name = sub.b;
	return _Utils_Tuple2(
		_Utils_ap(
			$elm$browser$Browser$Events$nodeToKey(node),
			name),
		sub);
};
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
var $elm$core$Dict$merge = F6(
	function (leftStep, bothStep, rightStep, leftDict, rightDict, initialResult) {
		var stepState = F3(
			function (rKey, rValue, _v0) {
				stepState:
				while (true) {
					var list = _v0.a;
					var result = _v0.b;
					if (!list.b) {
						return _Utils_Tuple2(
							list,
							A3(rightStep, rKey, rValue, result));
					} else {
						var _v2 = list.a;
						var lKey = _v2.a;
						var lValue = _v2.b;
						var rest = list.b;
						if (_Utils_cmp(lKey, rKey) < 0) {
							var $temp$rKey = rKey,
								$temp$rValue = rValue,
								$temp$_v0 = _Utils_Tuple2(
								rest,
								A3(leftStep, lKey, lValue, result));
							rKey = $temp$rKey;
							rValue = $temp$rValue;
							_v0 = $temp$_v0;
							continue stepState;
						} else {
							if (_Utils_cmp(lKey, rKey) > 0) {
								return _Utils_Tuple2(
									list,
									A3(rightStep, rKey, rValue, result));
							} else {
								return _Utils_Tuple2(
									rest,
									A4(bothStep, lKey, lValue, rValue, result));
							}
						}
					}
				}
			});
		var _v3 = A3(
			$elm$core$Dict$foldl,
			stepState,
			_Utils_Tuple2(
				$elm$core$Dict$toList(leftDict),
				initialResult),
			rightDict);
		var leftovers = _v3.a;
		var intermediateResult = _v3.b;
		return A3(
			$elm$core$List$foldl,
			F2(
				function (_v4, result) {
					var k = _v4.a;
					var v = _v4.b;
					return A3(leftStep, k, v, result);
				}),
			intermediateResult,
			leftovers);
	});
var $elm$browser$Browser$Events$Event = F2(
	function (key, event) {
		return {ak: event, aq: key};
	});
var $elm$browser$Browser$Events$spawn = F3(
	function (router, key, _v0) {
		var node = _v0.a;
		var name = _v0.b;
		var actualNode = function () {
			if (!node) {
				return _Browser_doc;
			} else {
				return _Browser_window;
			}
		}();
		return A2(
			$elm$core$Task$map,
			function (value) {
				return _Utils_Tuple2(key, value);
			},
			A3(
				_Browser_on,
				actualNode,
				name,
				function (event) {
					return A2(
						$elm$core$Platform$sendToSelf,
						router,
						A2($elm$browser$Browser$Events$Event, key, event));
				}));
	});
var $elm$core$Dict$union = F2(
	function (t1, t2) {
		return A3($elm$core$Dict$foldl, $elm$core$Dict$insert, t2, t1);
	});
var $elm$browser$Browser$Events$onEffects = F3(
	function (router, subs, state) {
		var stepRight = F3(
			function (key, sub, _v6) {
				var deads = _v6.a;
				var lives = _v6.b;
				var news = _v6.c;
				return _Utils_Tuple3(
					deads,
					lives,
					A2(
						$elm$core$List$cons,
						A3($elm$browser$Browser$Events$spawn, router, key, sub),
						news));
			});
		var stepLeft = F3(
			function (_v4, pid, _v5) {
				var deads = _v5.a;
				var lives = _v5.b;
				var news = _v5.c;
				return _Utils_Tuple3(
					A2($elm$core$List$cons, pid, deads),
					lives,
					news);
			});
		var stepBoth = F4(
			function (key, pid, _v2, _v3) {
				var deads = _v3.a;
				var lives = _v3.b;
				var news = _v3.c;
				return _Utils_Tuple3(
					deads,
					A3($elm$core$Dict$insert, key, pid, lives),
					news);
			});
		var newSubs = A2($elm$core$List$map, $elm$browser$Browser$Events$addKey, subs);
		var _v0 = A6(
			$elm$core$Dict$merge,
			stepLeft,
			stepBoth,
			stepRight,
			state.av,
			$elm$core$Dict$fromList(newSubs),
			_Utils_Tuple3(_List_Nil, $elm$core$Dict$empty, _List_Nil));
		var deadPids = _v0.a;
		var livePids = _v0.b;
		var makeNewPids = _v0.c;
		return A2(
			$elm$core$Task$andThen,
			function (pids) {
				return $elm$core$Task$succeed(
					A2(
						$elm$browser$Browser$Events$State,
						newSubs,
						A2(
							$elm$core$Dict$union,
							livePids,
							$elm$core$Dict$fromList(pids))));
			},
			A2(
				$elm$core$Task$andThen,
				function (_v1) {
					return $elm$core$Task$sequence(makeNewPids);
				},
				$elm$core$Task$sequence(
					A2($elm$core$List$map, $elm$core$Process$kill, deadPids))));
	});
var $elm$browser$Browser$Events$onSelfMsg = F3(
	function (router, _v0, state) {
		var key = _v0.aq;
		var event = _v0.ak;
		var toMessage = function (_v2) {
			var subKey = _v2.a;
			var _v3 = _v2.b;
			var node = _v3.a;
			var name = _v3.b;
			var decoder = _v3.c;
			return _Utils_eq(subKey, key) ? A2(_Browser_decodeEvent, decoder, event) : $elm$core$Maybe$Nothing;
		};
		var messages = A2($elm$core$List$filterMap, toMessage, state.aK);
		return A2(
			$elm$core$Task$andThen,
			function (_v1) {
				return $elm$core$Task$succeed(state);
			},
			$elm$core$Task$sequence(
				A2(
					$elm$core$List$map,
					$elm$core$Platform$sendToApp(router),
					messages)));
	});
var $elm$browser$Browser$Events$subMap = F2(
	function (func, _v0) {
		var node = _v0.a;
		var name = _v0.b;
		var decoder = _v0.c;
		return A3(
			$elm$browser$Browser$Events$MySub,
			node,
			name,
			A2($elm$json$Json$Decode$map, func, decoder));
	});
_Platform_effectManagers['Browser.Events'] = _Platform_createManager($elm$browser$Browser$Events$init, $elm$browser$Browser$Events$onEffects, $elm$browser$Browser$Events$onSelfMsg, 0, $elm$browser$Browser$Events$subMap);
var $elm$browser$Browser$Events$subscription = _Platform_leaf('Browser.Events');
var $elm$browser$Browser$Events$on = F3(
	function (node, name, decoder) {
		return $elm$browser$Browser$Events$subscription(
			A3($elm$browser$Browser$Events$MySub, node, name, decoder));
	});
var $elm$browser$Browser$Events$onKeyDown = A2($elm$browser$Browser$Events$on, 0, 'keydown');
var $author$project$Types$Failed = function (a) {
	return {$: 2, a: a};
};
var $author$project$Main$GotInfoboxMedia = F2(
	function (a, b) {
		return {$: 11, a: a, b: b};
	});
var $author$project$Main$GotResolvedInfoboxErb = F2(
	function (a, b) {
		return {$: 12, a: a, b: b};
	});
var $author$project$Main$GotResolvedInfoboxFlag = F2(
	function (a, b) {
		return {$: 13, a: a, b: b};
	});
var $author$project$Types$Loaded = function (a) {
	return {$: 1, a: a};
};
var $elm$json$Json$Encode$string = _Json_wrap;
var $author$project$Main$copyOverridesTsv = _Platform_outgoingPort('copyOverridesTsv', $elm$json$Json$Encode$string);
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
var $author$project$Filter$districtWikiTitle = F2(
	function (name, places) {
		return A2(
			$elm$core$Maybe$andThen,
			function (p) {
				return A2($elm$core$String$startsWith, 'Okres ', p.aC) ? $elm$core$Maybe$Just(
					p.T + (' (' + ($elm$core$String$toLower(p.aC) + ')'))) : $elm$core$Maybe$Nothing;
			},
			$elm$core$List$head(
				A2(
					$elm$core$List$filter,
					function (p) {
						return _Utils_eq(p.T, name);
					},
					places)));
	});
var $author$project$Media$findPlaceByName = F2(
	function (name, places) {
		return $elm$core$List$head(
			A2(
				$elm$core$List$filter,
				function (p) {
					return _Utils_eq(p.T, name);
				},
				places));
	});
var $author$project$Media$fallbackErbStatus = F2(
	function (name, places) {
		var _v0 = A2(
			$elm$core$Maybe$andThen,
			function ($) {
				return $.a2;
			},
			A2($author$project$Media$findPlaceByName, name, places));
		if (!_v0.$) {
			var uri = _v0.a;
			return $author$project$Types$Loaded(uri);
		} else {
			return $author$project$Types$Failed('Erb sa nenašiel.');
		}
	});
var $author$project$Media$handleInfoboxErr = F2(
	function (name, model) {
		var nextFlagCache = _Utils_eq(
			A2($elm$core$Dict$get, name, model.o),
			$elm$core$Maybe$Just($author$project$Types$Loading)) ? A3(
			$elm$core$Dict$insert,
			name,
			$author$project$Types$Failed('Vlajka nie je k dispozícii'),
			model.o) : model.o;
		var nextErbCache = _Utils_eq(
			A2($elm$core$Dict$get, name, model.l),
			$elm$core$Maybe$Just($author$project$Types$Loading)) ? A3(
			$elm$core$Dict$insert,
			name,
			A2($author$project$Media$fallbackErbStatus, name, model.aw),
			model.l) : model.l;
		return _Utils_Tuple2(
			_Utils_update(
				model,
				{l: nextErbCache, o: nextFlagCache}),
			$elm$core$Platform$Cmd$none);
	});
var $author$project$Api$fetchCommonsFile = F2(
	function (toMsg, filename) {
		var title = A2($elm$core$String$startsWith, 'File:', filename) ? filename : ('File:' + filename);
		return A2(
			$author$project$Api$commonsBatchQuery,
			toMsg,
			_List_fromArray(
				[title]));
	});
var $author$project$Media$handleInfoboxOk = F5(
	function (gotErb, gotFlag, name, _v0, model) {
		var erbFile = _v0.a0;
		var flagFile = _v0.X;
		var needsFlag = _Utils_eq(
			A2($elm$core$Dict$get, name, model.o),
			$elm$core$Maybe$Just($author$project$Types$Loading));
		var needsErb = _Utils_eq(
			A2($elm$core$Dict$get, name, model.l),
			$elm$core$Maybe$Just($author$project$Types$Loading));
		var _v1 = function () {
			if (needsFlag) {
				if (!flagFile.$) {
					var f = flagFile.a;
					return _Utils_Tuple2(
						model.o,
						A2($author$project$Api$fetchCommonsFile, gotFlag, f));
				} else {
					return _Utils_Tuple2(
						A3(
							$elm$core$Dict$insert,
							name,
							$author$project$Types$Failed('Vlajka nie je k dispozícii'),
							model.o),
						$elm$core$Platform$Cmd$none);
				}
			} else {
				return _Utils_Tuple2(model.o, $elm$core$Platform$Cmd$none);
			}
		}();
		var nextFlagCache = _v1.a;
		var flagCmd = _v1.b;
		var _v3 = function () {
			if (needsErb) {
				if (!erbFile.$) {
					var f = erbFile.a;
					return _Utils_Tuple2(
						model.l,
						A2($author$project$Api$fetchCommonsFile, gotErb, f));
				} else {
					return _Utils_Tuple2(
						A3(
							$elm$core$Dict$insert,
							name,
							A2($author$project$Media$fallbackErbStatus, name, model.aw),
							model.l),
						$elm$core$Platform$Cmd$none);
				}
			} else {
				return _Utils_Tuple2(model.l, $elm$core$Platform$Cmd$none);
			}
		}();
		var nextErbCache = _v3.a;
		var erbCmd = _v3.b;
		return _Utils_Tuple2(
			_Utils_update(
				model,
				{l: nextErbCache, o: nextFlagCache}),
			$elm$core$Platform$Cmd$batch(
				_List_fromArray(
					[erbCmd, flagCmd])));
	});
var $elm$core$Set$member = F2(
	function (key, _v0) {
		var dict = _v0;
		return A2($elm$core$Dict$member, key, dict);
	});
var $author$project$Filter$nextMaxTier = function (t) {
	switch (t) {
		case 2:
			return 3;
		case 3:
			return 4;
		case 4:
			return 5;
		case 5:
			return 6;
		default:
			return 2;
	}
};
var $elm$core$Basics$not = _Basics_not;
var $author$project$Filter$overridesToTsv = function (ovs) {
	return A2(
		$elm$core$String$join,
		'\n',
		A2(
			$elm$core$List$map,
			function (_v0) {
				var k = _v0.a;
				var v = _v0.b;
				return k + ('\t' + v);
			},
			$elm$core$Dict$toList(ovs)));
};
var $author$project$Main$saveOverrides = _Platform_outgoingPort('saveOverrides', $elm$core$Basics$identity);
var $author$project$Types$isSamePlace = F2(
	function (a, b) {
		return _Utils_eq(a.T, b.T) && _Utils_eq(a.ba, b.ba);
	});
var $author$project$Filter$indexOfPlace = F2(
	function (target, list) {
		return A2(
			$elm$core$Maybe$withDefault,
			0,
			A2(
				$elm$core$Maybe$map,
				$elm$core$Tuple$first,
				$elm$core$List$head(
					A2(
						$elm$core$List$filter,
						function (_v0) {
							var p = _v0.b;
							return A2($author$project$Types$isSamePlace, target, p);
						},
						A2($elm$core$List$indexedMap, $elm$core$Tuple$pair, list)))));
	});
var $elm$core$Basics$min = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) < 0) ? x : y;
	});
var $author$project$Filter$selectAfterQuality = F4(
	function (q, selected, oldList, newList) {
		var idx = A2(
			$elm$core$Basics$min,
			A2($author$project$Filter$indexOfPlace, selected, oldList),
			A2(
				$elm$core$Basics$max,
				0,
				$elm$core$List$length(newList) - 1));
		return A2(
			$elm$core$Maybe$withDefault,
			_Utils_update(
				selected,
				{
					S: $elm$core$Maybe$Just(q)
				}),
			$elm$core$List$head(
				A2($elm$core$List$drop, idx, newList)));
	});
var $elm$core$Basics$modBy = _Basics_modBy;
var $author$project$Filter$stepPlace = F3(
	function (delta, current, list) {
		var _v0 = $elm$core$List$length(list);
		if (!_v0) {
			return $elm$core$Maybe$Nothing;
		} else {
			var n = _v0;
			return $elm$core$List$head(
				A2(
					$elm$core$List$drop,
					A2(
						$elm$core$Basics$modBy,
						n,
						A2($author$project$Filter$indexOfPlace, current, list) + delta),
					list));
		}
	});
var $author$project$DiscoveryRules$isIgnoredWikiAsset = function (l) {
	return A2(
		$elm$core$List$any,
		function (k) {
			return A2($elm$core$String$contains, k, l);
		},
		_List_fromArray(
			['flag_of_slovakia', 'relief_map', 'red_pog', 'commons-logo', 'disambig', 'gnome-globe']));
};
var $author$project$DiscoveryRules$isCoatFilename = function (f) {
	var l = $elm$core$String$toLower(f);
	return (!$author$project$DiscoveryRules$isIgnoredWikiAsset(l)) && A2(
		$elm$core$List$any,
		function (k) {
			return A2($elm$core$String$contains, k, l);
		},
		_List_fromArray(
			['coat_of_arms', 'coat of arms', 'coa', 'erb', 'znak', 'crest']));
};
var $author$project$DiscoveryRules$isFlagFilename = function (f) {
	var l = $elm$core$String$toLower(f);
	return (!$author$project$DiscoveryRules$isIgnoredWikiAsset(l)) && (A2($elm$core$String$contains, 'flag', l) || A2($elm$core$String$contains, 'vlajka', l));
};
var $elm$json$Json$Decode$list = _Json_decodeList;
var $author$project$Api$fetchInfoboxMedia = F2(
	function (toMsg, pageTitle) {
		var url = 'https://' + ('sk.wikipedia.org' + ('/w/api.php?action=parse&prop=images&section=0&redirects=1&format=json&origin=*&page=' + $elm$url$Url$percentEncode(
			A3($elm$core$String$replace, ' ', '_', pageTitle))));
		return $elm$http$Http$get(
			{
				W: A2(
					$elm$http$Http$expectJson,
					toMsg,
					A2(
						$elm$json$Json$Decode$map,
						function (imgs) {
							var flagFile = $elm$core$List$head(
								A2($elm$core$List$filter, $author$project$DiscoveryRules$isFlagFilename, imgs));
							var erbFile = $elm$core$List$head(
								A2($elm$core$List$filter, $author$project$DiscoveryRules$isCoatFilename, imgs));
							return {a0: erbFile, X: flagFile};
						},
						A2(
							$elm$json$Json$Decode$at,
							_List_fromArray(
								['parse', 'images']),
							$elm$json$Json$Decode$list($elm$json$Json$Decode$string)))),
				ad: url
			});
	});
var $elm$core$Set$insert = F2(
	function (key, _v0) {
		var dict = _v0;
		return A3($elm$core$Dict$insert, key, 0, dict);
	});
var $author$project$Media$triggerInfoboxLookup = F3(
	function (gotInfobox, name, model) {
		if (A2($elm$core$Set$member, name, model.U)) {
			return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
		} else {
			var title = A2(
				$elm$core$Maybe$withDefault,
				name,
				A2(
					$elm$core$Maybe$andThen,
					function (info) {
						return $elm$core$List$head(
							A2(
								$elm$core$List$drop,
								1,
								A2($elm$core$String$split, '/wiki/', info.bq)));
					},
					A2(
						$elm$core$Maybe$andThen,
						$elm$core$Basics$identity,
						A2($elm$core$Dict$get, name, model.z))));
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						U: A2($elm$core$Set$insert, name, model.U)
					}),
				A2($author$project$Api$fetchInfoboxMedia, gotInfobox, title));
		}
	});
var $author$project$Main$update = F2(
	function (msg, model) {
		switch (msg.$) {
			case 0:
				var p = msg.a;
				return A2(
					$author$project$Main$selectPlace,
					p,
					_Utils_update(
						model,
						{bt: ''}));
			case 1:
				var delta = msg.a;
				var _v1 = A3(
					$author$project$Filter$stepPlace,
					delta,
					model.x,
					$author$project$Filter$filteredPlaces(model));
				if (!_v1.$) {
					var next = _v1.a;
					return A2($author$project$Main$selectPlace, next, model);
				} else {
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				}
			case 2:
				var h = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{L: h}),
					$elm$core$Platform$Cmd$none);
			case 3:
				var q = msg.a;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{bt: q}),
					$elm$core$Platform$Cmd$none);
			case 4:
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{F: !model.F}),
					$elm$core$Platform$Cmd$none);
			case 5:
				var nextTier = $author$project$Filter$nextMaxTier(model.ar);
				var m2 = _Utils_update(
					model,
					{ar: nextTier});
				return (_Utils_cmp(
					$author$project$Filter$placeRank(m2.x),
					nextTier) > 0) ? A2(
					$elm$core$Maybe$withDefault,
					_Utils_Tuple2(m2, $elm$core$Platform$Cmd$none),
					A2(
						$elm$core$Maybe$map,
						function (p) {
							return A2($author$project$Main$selectPlace, p, m2);
						},
						$elm$core$List$head(
							$author$project$Filter$filteredPlaces(m2)))) : _Utils_Tuple2(m2, $elm$core$Platform$Cmd$none);
			case 6:
				var q = msg.a;
				var newOvs = A3($elm$core$Dict$insert, model.x.T, q, model.N);
				var m2 = _Utils_update(
					model,
					{
						N: newOvs,
						aw: A2($author$project$Filter$applyOverrides, newOvs, model.aw)
					});
				var nextSel = A4(
					$author$project$Filter$selectAfterQuality,
					q,
					model.x,
					$author$project$Filter$filteredPlaces(model),
					$author$project$Filter$filteredPlaces(m2));
				var _v2 = A2($author$project$Main$selectPlace, nextSel, m2);
				var m3 = _v2.a;
				var cmd = _v2.b;
				return _Utils_Tuple2(
					m3,
					$elm$core$Platform$Cmd$batch(
						_List_fromArray(
							[
								cmd,
								$author$project$Main$saveOverrides(
								A3($elm$json$Json$Encode$dict, $elm$core$Basics$identity, $elm$json$Json$Encode$string, newOvs))
							])));
			case 7:
				return _Utils_Tuple2(
					model,
					$author$project$Main$copyOverridesTsv(
						$author$project$Filter$overridesToTsv(model.N)));
			case 8:
				if (!msg.b.$) {
					var name = msg.a;
					var url = msg.b.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								l: A3(
									$elm$core$Dict$insert,
									name,
									$author$project$Types$Loaded(url),
									model.l)
							}),
						$elm$core$Platform$Cmd$none);
				} else {
					var name = msg.a;
					return A2($elm$core$Set$member, name, model.U) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{
								l: A3(
									$elm$core$Dict$insert,
									name,
									A2($author$project$Media$fallbackErbStatus, name, model.aw),
									model.l)
							}),
						$elm$core$Platform$Cmd$none) : A3(
						$author$project$Media$triggerInfoboxLookup,
						$author$project$Main$GotInfoboxMedia(name),
						name,
						model);
				}
			case 9:
				if (!msg.b.$) {
					var name = msg.a;
					var url = msg.b.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								o: A3(
									$elm$core$Dict$insert,
									name,
									$author$project$Types$Loaded(url),
									model.o)
							}),
						$elm$core$Platform$Cmd$none);
				} else {
					var name = msg.a;
					return A2($elm$core$Set$member, name, model.U) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{
								o: A3(
									$elm$core$Dict$insert,
									name,
									$author$project$Types$Failed('Vlajka nie je k dispozícii'),
									model.o)
							}),
						$elm$core$Platform$Cmd$none) : A3(
						$author$project$Media$triggerInfoboxLookup,
						$author$project$Main$GotInfoboxMedia(name),
						name,
						model);
				}
			case 11:
				if (!msg.b.$) {
					var name = msg.a;
					var files = msg.b.a;
					return A5(
						$author$project$Media$handleInfoboxOk,
						$author$project$Main$GotResolvedInfoboxErb(name),
						$author$project$Main$GotResolvedInfoboxFlag(name),
						name,
						files,
						model);
				} else {
					var name = msg.a;
					return A2($author$project$Media$handleInfoboxErr, name, model);
				}
			case 12:
				if (!msg.b.$) {
					var name = msg.a;
					var url = msg.b.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								l: A3(
									$elm$core$Dict$insert,
									name,
									$author$project$Types$Loaded(url),
									model.l)
							}),
						$elm$core$Platform$Cmd$none);
				} else {
					var name = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								l: A3(
									$elm$core$Dict$insert,
									name,
									A2($author$project$Media$fallbackErbStatus, name, model.aw),
									model.l)
							}),
						$elm$core$Platform$Cmd$none);
				}
			case 13:
				if (!msg.b.$) {
					var name = msg.a;
					var url = msg.b.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								o: A3(
									$elm$core$Dict$insert,
									name,
									$author$project$Types$Loaded(url),
									model.o)
							}),
						$elm$core$Platform$Cmd$none);
				} else {
					var name = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								o: A3(
									$elm$core$Dict$insert,
									name,
									$author$project$Types$Failed('Vlajka nie je k dispozícii'),
									model.o)
							}),
						$elm$core$Platform$Cmd$none);
				}
			default:
				if (!msg.c.$) {
					var name = msg.a;
					var info = msg.c.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								z: A3(
									$elm$core$Dict$insert,
									name,
									$elm$core$Maybe$Just(info),
									model.z)
							}),
						$elm$core$Platform$Cmd$none);
				} else {
					var name = msg.a;
					var canRetry = msg.b;
					var _v3 = A2(
						$elm$core$Maybe$andThen,
						function (_v4) {
							return A2($author$project$Filter$districtWikiTitle, name, model.aw);
						},
						canRetry ? $elm$core$Maybe$Just(0) : $elm$core$Maybe$Nothing);
					if (!_v3.$) {
						var title = _v3.a;
						return _Utils_Tuple2(
							model,
							A2(
								$author$project$Api$fetchWikiByTitle,
								A2($author$project$Main$GotWiki, name, false),
								title));
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									z: A3($elm$core$Dict$insert, name, $elm$core$Maybe$Nothing, model.z)
								}),
							$elm$core$Platform$Cmd$none);
					}
				}
		}
	});
var $elm$json$Json$Decode$value = _Json_decodeValue;
var $elm$html$Html$Attributes$stringProperty = F2(
	function (key, string) {
		return A2(
			_VirtualDom_property,
			key,
			$elm$json$Json$Encode$string(string));
	});
var $elm$html$Html$Attributes$class = $elm$html$Html$Attributes$stringProperty('className');
var $elm$html$Html$div = _VirtualDom_node('div');
var $elm$html$Html$main_ = _VirtualDom_node('main');
var $elm$core$List$partition = F2(
	function (pred, list) {
		var step = F2(
			function (x, _v0) {
				var trues = _v0.a;
				var falses = _v0.b;
				return pred(x) ? _Utils_Tuple2(
					A2($elm$core$List$cons, x, trues),
					falses) : _Utils_Tuple2(
					trues,
					A2($elm$core$List$cons, x, falses));
			});
		return A3(
			$elm$core$List$foldr,
			step,
			_Utils_Tuple2(_List_Nil, _List_Nil),
			list);
	});
var $elm$html$Html$section = _VirtualDom_node('section');
var $elm$html$Html$Attributes$alt = $elm$html$Html$Attributes$stringProperty('alt');
var $elm$virtual_dom$VirtualDom$attribute = F2(
	function (key, value) {
		return A2(
			_VirtualDom_attribute,
			_VirtualDom_noOnOrFormAction(key),
			_VirtualDom_noJavaScriptOrHtmlUri(value));
	});
var $elm$html$Html$Attributes$attribute = $elm$virtual_dom$VirtualDom$attribute;
var $elm$html$Html$img = _VirtualDom_node('img');
var $elm$virtual_dom$VirtualDom$Normal = function (a) {
	return {$: 0, a: a};
};
var $elm$virtual_dom$VirtualDom$on = _VirtualDom_on;
var $elm$html$Html$Events$on = F2(
	function (event, decoder) {
		return A2(
			$elm$virtual_dom$VirtualDom$on,
			event,
			$elm$virtual_dom$VirtualDom$Normal(decoder));
	});
var $elm$html$Html$Events$onDoubleClick = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'dblclick',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$html$Html$span = _VirtualDom_node('span');
var $elm$html$Html$Attributes$src = function (url) {
	return A2(
		$elm$html$Html$Attributes$stringProperty,
		'src',
		_VirtualDom_noJavaScriptOrHtmlUri(url));
};
var $elm$virtual_dom$VirtualDom$style = _VirtualDom_style;
var $elm$html$Html$Attributes$style = $elm$virtual_dom$VirtualDom$style;
var $elm$virtual_dom$VirtualDom$text = _VirtualDom_text;
var $elm$html$Html$text = $elm$virtual_dom$VirtualDom$text;
var $elm$html$Html$Attributes$title = $elm$html$Html$Attributes$stringProperty('title');
var $author$project$View$viewCoat = function (state) {
	var _v0 = A2($elm$core$Dict$get, state.x.T, state.l);
	_v0$2:
	while (true) {
		if (!_v0.$) {
			switch (_v0.a.$) {
				case 1:
					var url = _v0.a.a;
					return state.F ? A2(
						$elm$html$Html$img,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$src(url),
								$elm$html$Html$Attributes$alt('Erb: ' + state.x.T),
								A2($elm$html$Html$Attributes$attribute, 'referrerpolicy', 'no-referrer'),
								$elm$html$Html$Events$onDoubleClick(state.bl),
								$elm$html$Html$Attributes$title('Dvojklik: prispôsobiť veľkosť'),
								A2($elm$html$Html$Attributes$style, 'width', 'auto'),
								A2($elm$html$Html$Attributes$style, 'height', 'auto'),
								A2($elm$html$Html$Attributes$style, 'max-width', 'none'),
								A2($elm$html$Html$Attributes$style, 'max-height', 'none'),
								A2($elm$html$Html$Attributes$style, 'image-rendering', 'pixelated'),
								A2($elm$html$Html$Attributes$style, 'cursor', 'zoom-out')
							]),
						_List_Nil) : A2(
						$elm$html$Html$img,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$src(url),
								$elm$html$Html$Attributes$class('erb-img-scaled'),
								$elm$html$Html$Attributes$alt('Erb: ' + state.x.T),
								A2($elm$html$Html$Attributes$attribute, 'referrerpolicy', 'no-referrer'),
								$elm$html$Html$Events$onDoubleClick(state.bl),
								$elm$html$Html$Attributes$title('Dvojklik: pôvodné 1:1 rozlíšenie'),
								A2($elm$html$Html$Attributes$style, 'cursor', 'zoom-in')
							]),
						_List_Nil);
				case 2:
					return $elm$html$Html$text('');
				default:
					break _v0$2;
			}
		} else {
			break _v0$2;
		}
	}
	return A2(
		$elm$html$Html$span,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('status-msg')
			]),
		_List_fromArray(
			[
				$elm$html$Html$text('Načítavam erb...')
			]));
};
var $elm$html$Html$p = _VirtualDom_node('p');
var $elm$regex$Regex$Match = F4(
	function (match, index, number, submatches) {
		return {a6: index, bd: match, bg: number, by: submatches};
	});
var $elm$regex$Regex$fromStringWith = _Regex_fromStringWith;
var $elm$regex$Regex$fromString = function (string) {
	return A2(
		$elm$regex$Regex$fromStringWith,
		{aW: false, bf: false},
		string);
};
var $elm$regex$Regex$replace = _Regex_replaceAtMost(_Regex_infinity);
var $author$project$Types$stripLeadingTownName = F2(
	function (intro, town) {
		var escaped = A2(
			$elm$core$Maybe$withDefault,
			$elm$core$String$trim(town),
			A2(
				$elm$core$Maybe$map,
				function (re) {
					return A3(
						$elm$regex$Regex$replace,
						re,
						function (m) {
							return '\\' + m.bd;
						},
						$elm$core$String$trim(town));
				},
				$elm$regex$Regex$fromString('[.*+?^${}()|[\\]\\\\]')));
		var clean = $elm$core$String$trim(intro);
		var stripped = $elm$core$String$trim(
			A2(
				$elm$core$Maybe$withDefault,
				clean,
				A2(
					$elm$core$Maybe$map,
					function (re) {
						return A3(
							$elm$regex$Regex$replace,
							re,
							function (_v2) {
								return '';
							},
							clean);
					},
					A2(
						$elm$regex$Regex$fromStringWith,
						{aW: true, bf: false},
						'^' + (escaped + '\\s*(?:\\([^)]*\\)\\s*)?(?:je|sú|bol|bola)?\\s*')))));
		var _v0 = $elm$core$String$uncons(stripped);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var first = _v1.a;
			var rest = _v1.b;
			return A2(
				$elm$core$String$cons,
				$elm$core$Char$toUpper(first),
				rest);
		} else {
			return clean;
		}
	});
var $elm$svg$Svg$Attributes$class = _VirtualDom_attribute('class');
var $elm$svg$Svg$Attributes$d = _VirtualDom_attribute('d');
var $elm$svg$Svg$Attributes$fill = _VirtualDom_attribute('fill');
var $elm$svg$Svg$Attributes$height = _VirtualDom_attribute('height');
var $elm$svg$Svg$trustedNode = _VirtualDom_nodeNS('http://www.w3.org/2000/svg');
var $elm$svg$Svg$path = $elm$svg$Svg$trustedNode('path');
var $elm$svg$Svg$Attributes$stroke = _VirtualDom_attribute('stroke');
var $elm$svg$Svg$Attributes$strokeWidth = _VirtualDom_attribute('stroke-width');
var $elm$svg$Svg$svg = $elm$svg$Svg$trustedNode('svg');
var $elm$svg$Svg$Attributes$viewBox = _VirtualDom_attribute('viewBox');
var $elm$svg$Svg$Attributes$width = _VirtualDom_attribute('width');
var $author$project$View$viewFlag = function (state) {
	var _v0 = A2($elm$core$Dict$get, state.x.T, state.o);
	_v0$2:
	while (true) {
		if (!_v0.$) {
			switch (_v0.a.$) {
				case 1:
					var url = _v0.a.a;
					return A2(
						$elm$html$Html$img,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$src(url),
								$elm$html$Html$Attributes$alt('Vlajka — ' + state.x.T),
								A2($elm$html$Html$Attributes$attribute, 'referrerpolicy', 'no-referrer')
							]),
						_List_Nil);
				case 2:
					return $elm$html$Html$text('');
				default:
					break _v0$2;
			}
		} else {
			break _v0$2;
		}
	}
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('flag-loading'),
				$elm$html$Html$Attributes$title('Hľadám vlajku...')
			]),
		_List_fromArray(
			[
				A2(
				$elm$svg$Svg$svg,
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$class('hourglass-icon'),
						$elm$svg$Svg$Attributes$viewBox('0 0 24 24'),
						$elm$svg$Svg$Attributes$width('28'),
						$elm$svg$Svg$Attributes$height('28'),
						$elm$svg$Svg$Attributes$fill('none'),
						$elm$svg$Svg$Attributes$stroke('currentColor'),
						$elm$svg$Svg$Attributes$strokeWidth('1.8')
					]),
				_List_fromArray(
					[
						A2(
						$elm$svg$Svg$path,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$d('M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2')
							]),
						_List_Nil)
					]))
			]));
};
var $author$project$View$viewErbFlagPanel = function (state) {
	var introText = A2(
		$elm$core$Maybe$withDefault,
		'',
		A2(
			$elm$core$Maybe$map,
			function (info) {
				return A2($author$project$Types$stripLeadingTownName, info.a8, state.x.T);
			},
			A2(
				$elm$core$Maybe$andThen,
				$elm$core$Basics$identity,
				A2($elm$core$Dict$get, state.x.T, state.z))));
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel erb-flag-panel')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('erb-details-col')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$p,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('town-wiki-intro')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(introText)
							]))
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('flag-display-col')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('flag-frame')
							]),
						_List_fromArray(
							[
								$author$project$View$viewFlag(state)
							]))
					]))
			]));
};
var $elm$core$String$fromFloat = _String_fromNumber;
var $elm$svg$Svg$g = $elm$svg$Svg$trustedNode('g');
var $elm$virtual_dom$VirtualDom$lazy5 = _VirtualDom_lazy5;
var $elm$svg$Svg$Lazy$lazy5 = $elm$virtual_dom$VirtualDom$lazy5;
var $elm$svg$Svg$Attributes$preserveAspectRatio = _VirtualDom_attribute('preserveAspectRatio');
var $author$project$Types$projectCoords = F2(
	function (lat, lon) {
		return _Utils_Tuple2(((lon - 16.6) / 6.4) * 1032.0, ((49.8 - lat) / 2.2) * 533.0);
	});
var $elm$svg$Svg$circle = $elm$svg$Svg$trustedNode('circle');
var $elm$svg$Svg$Attributes$cx = _VirtualDom_attribute('cx');
var $elm$svg$Svg$Attributes$cy = _VirtualDom_attribute('cy');
var $elm$svg$Svg$Events$onClick = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'click',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$svg$Svg$Events$onMouseOut = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'mouseout',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$svg$Svg$Events$onMouseOver = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'mouseover',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$svg$Svg$Attributes$pointerEvents = _VirtualDom_attribute('pointer-events');
var $elm$svg$Svg$Attributes$r = _VirtualDom_attribute('r');
var $author$project$MapLayer$renderPinGroup = F5(
	function (onSelect, onHover, selected, _v0, places) {
		return A2(
			$elm$svg$Svg$g,
			_List_Nil,
			A2(
				$elm$core$List$map,
				function (p) {
					var _v1 = A2($author$project$Types$isSamePlace, selected, p) ? _Utils_Tuple2('6.5', 'town-dot active') : ((_Utils_eq(
						p.aM,
						$elm$core$Maybe$Just('city')) || p.a9) ? _Utils_Tuple2('4.2', 'town-dot') : (_Utils_eq(
						p.aM,
						$elm$core$Maybe$Just('town')) ? _Utils_Tuple2('3.0', 'secondary-town-dot') : _Utils_Tuple2('1.0', 'village-dot')));
					var visR = _v1.a;
					var dotClass = _v1.b;
					var _v2 = A2($author$project$Types$projectCoords, p.ba, p.bc);
					var cx = _v2.a;
					var cy = _v2.b;
					return A2(
						$elm$svg$Svg$g,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$elm$svg$Svg$circle,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$cx(
										$elm$core$String$fromFloat(cx)),
										$elm$svg$Svg$Attributes$cy(
										$elm$core$String$fromFloat(cy)),
										$elm$svg$Svg$Attributes$r('5.5'),
										$elm$svg$Svg$Attributes$fill('transparent'),
										$elm$svg$Svg$Attributes$pointerEvents('all'),
										$elm$svg$Svg$Attributes$class('pin-hit-target'),
										$elm$svg$Svg$Events$onClick(
										onSelect(p)),
										$elm$svg$Svg$Events$onMouseOver(
										onHover(
											$elm$core$Maybe$Just(p))),
										$elm$svg$Svg$Events$onMouseOut(
										onHover($elm$core$Maybe$Nothing))
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$circle,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$cx(
										$elm$core$String$fromFloat(cx)),
										$elm$svg$Svg$Attributes$cy(
										$elm$core$String$fromFloat(cy)),
										$elm$svg$Svg$Attributes$r(visR),
										$elm$svg$Svg$Attributes$pointerEvents('none'),
										$elm$svg$Svg$Attributes$class(dotClass)
									]),
								_List_Nil)
							]));
				},
				places));
	});
var $elm$svg$Svg$text = $elm$virtual_dom$VirtualDom$text;
var $elm$svg$Svg$Attributes$textAnchor = _VirtualDom_attribute('text-anchor');
var $elm$svg$Svg$text_ = $elm$svg$Svg$trustedNode('text');
var $elm$svg$Svg$Attributes$x = _VirtualDom_attribute('x');
var $elm$svg$Svg$Attributes$y = _VirtualDom_attribute('y');
var $author$project$View$viewMap = F3(
	function (state, towns, villages) {
		var svgLabel = F4(
			function (cls, _v4, dy, txt) {
				var x = _v4.a;
				var y = _v4.b;
				var _v3 = (x > 820) ? _Utils_Tuple2(-12, 'end') : _Utils_Tuple2(12, 'start');
				var offsetX = _v3.a;
				var anchor = _v3.b;
				return A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x(
							$elm$core$String$fromFloat(x + offsetX)),
							$elm$svg$Svg$Attributes$y(
							$elm$core$String$fromFloat(y + dy)),
							$elm$svg$Svg$Attributes$textAnchor(anchor),
							$elm$svg$Svg$Attributes$class(cls)
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text(txt)
						]));
			});
		var perms = A2(
			$elm$core$List$map,
			function (_v2) {
				var n = _v2.a;
				var lat = _v2.b;
				var lon = _v2.c;
				return A4(
					svgLabel,
					'permanent-town-label',
					A2($author$project$Types$projectCoords, lat, lon),
					6,
					n);
			},
			A2(
				$elm$core$List$filter,
				function (_v1) {
					var n = _v1.a;
					return !_Utils_eq(
						$author$project$Types$normalizeSlovak(n),
						$author$project$Types$normalizeSlovak(state.x.T));
				},
				_List_fromArray(
					[
						_Utils_Tuple3('Bratislava', 48.1486, 17.1077),
						_Utils_Tuple3('Trnava', 48.3774, 17.5883),
						_Utils_Tuple3('Trenčín', 48.8945, 18.0444),
						_Utils_Tuple3('Levice', 48.2156, 18.6071),
						_Utils_Tuple3('Žilina', 49.2231, 18.7394),
						_Utils_Tuple3('Zvolen', 48.5744, 19.1532),
						_Utils_Tuple3('Banská Bystrica', 48.7395, 19.1535),
						_Utils_Tuple3('Ružomberok', 49.0748, 19.3075),
						_Utils_Tuple3('Lučenec', 48.3325, 19.6671),
						_Utils_Tuple3('Poprad', 49.0614, 20.2979),
						_Utils_Tuple3('Prešov', 48.9984, 21.2339),
						_Utils_Tuple3('Bardejov', 49.2918, 21.2727),
						_Utils_Tuple3('Košice', 48.7164, 21.2611)
					])));
		var hoverEl = function () {
			var _v0 = state.L;
			if (!_v0.$) {
				var h = _v0.a;
				return A2($author$project$Types$isSamePlace, state.x, h) ? _List_Nil : _List_fromArray(
					[
						A4(
						svgLabel,
						'hover-town-label',
						A2($author$project$Types$projectCoords, h.ba, h.bc),
						-10,
						h.T)
					]);
			} else {
				return _List_Nil;
			}
		}();
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('panel map-panel')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('map-wrapper')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$img,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('base-map'),
									$elm$html$Html$Attributes$src('slovakia.svg'),
									$elm$html$Html$Attributes$alt('Mapa Slovenska')
								]),
							_List_Nil),
							A2(
							$elm$svg$Svg$svg,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$class('pin-overlay'),
									$elm$svg$Svg$Attributes$viewBox('0 0 1032.3127 532.83154'),
									$elm$svg$Svg$Attributes$preserveAspectRatio('xMidYMid meet')
								]),
							_List_fromArray(
								[
									A6($elm$svg$Svg$Lazy$lazy5, $author$project$MapLayer$renderPinGroup, state.bj, state.bh, state.x, false, villages),
									A6($elm$svg$Svg$Lazy$lazy5, $author$project$MapLayer$renderPinGroup, state.bj, state.bh, state.x, true, towns),
									A2(
									$elm$svg$Svg$g,
									_List_Nil,
									_Utils_ap(
										perms,
										_Utils_ap(
											hoverEl,
											_List_fromArray(
												[
													A4(
													svgLabel,
													'town-label',
													A2($author$project$Types$projectCoords, state.x.ba, state.x.bc),
													8,
													state.x.T)
												]))))
								]))
						]))
				]));
	});
var $elm$core$Tuple$second = function (_v0) {
	var y = _v0.b;
	return y;
};
var $elm$html$Html$Attributes$classList = function (classes) {
	return $elm$html$Html$Attributes$class(
		A2(
			$elm$core$String$join,
			' ',
			A2(
				$elm$core$List$map,
				$elm$core$Tuple$first,
				A2($elm$core$List$filter, $elm$core$Tuple$second, classes))));
};
var $elm$html$Html$input = _VirtualDom_node('input');
var $elm$html$Html$li = _VirtualDom_node('li');
var $elm$html$Html$Events$alwaysStop = function (x) {
	return _Utils_Tuple2(x, true);
};
var $elm$virtual_dom$VirtualDom$MayStopPropagation = function (a) {
	return {$: 1, a: a};
};
var $elm$html$Html$Events$stopPropagationOn = F2(
	function (event, decoder) {
		return A2(
			$elm$virtual_dom$VirtualDom$on,
			event,
			$elm$virtual_dom$VirtualDom$MayStopPropagation(decoder));
	});
var $elm$html$Html$Events$targetValue = A2(
	$elm$json$Json$Decode$at,
	_List_fromArray(
		['target', 'value']),
	$elm$json$Json$Decode$string);
var $elm$html$Html$Events$onInput = function (tagger) {
	return A2(
		$elm$html$Html$Events$stopPropagationOn,
		'input',
		A2(
			$elm$json$Json$Decode$map,
			$elm$html$Html$Events$alwaysStop,
			A2($elm$json$Json$Decode$map, tagger, $elm$html$Html$Events$targetValue)));
};
var $author$project$Types$placeKind = function (p) {
	return (p.a9 || (_Utils_eq(
		p.aM,
		$elm$core$Maybe$Just('town')) || _Utils_eq(
		p.aM,
		$elm$core$Maybe$Just('city')))) ? 'Mesto' : 'Obec';
};
var $elm$html$Html$Attributes$placeholder = $elm$html$Html$Attributes$stringProperty('placeholder');
var $elm$virtual_dom$VirtualDom$MayPreventDefault = function (a) {
	return {$: 2, a: a};
};
var $elm$html$Html$Events$preventDefaultOn = F2(
	function (event, decoder) {
		return A2(
			$elm$virtual_dom$VirtualDom$on,
			event,
			$elm$virtual_dom$VirtualDom$MayPreventDefault(decoder));
	});
var $elm$html$Html$small = _VirtualDom_node('small');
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
var $elm$html$Html$Attributes$type_ = $elm$html$Html$Attributes$stringProperty('type');
var $elm$html$Html$ul = _VirtualDom_node('ul');
var $elm$html$Html$Attributes$value = $elm$html$Html$Attributes$stringProperty('value');
var $elm$html$Html$button = _VirtualDom_node('button');
var $elm$html$Html$Attributes$id = $elm$html$Html$Attributes$stringProperty('id');
var $elm$svg$Svg$Attributes$strokeLinecap = _VirtualDom_attribute('stroke-linecap');
var $elm$svg$Svg$Attributes$strokeLinejoin = _VirtualDom_attribute('stroke-linejoin');
var $author$project$MapLayer$viewManualButton = A2(
	$elm$html$Html$button,
	_List_fromArray(
		[
			$elm$html$Html$Attributes$id('manual-btn'),
			$elm$html$Html$Attributes$type_('button'),
			$elm$html$Html$Attributes$title('Informácie a návod'),
			A2($elm$html$Html$Attributes$attribute, 'onmousedown', 'event.preventDefault(); event.stopPropagation();'),
			A2($elm$html$Html$Attributes$attribute, 'onclick', 'event.stopPropagation(); this.blur(); document.getElementById(\'manual-dialog\').showModal();')
		]),
	_List_fromArray(
		[
			A2(
			$elm$svg$Svg$svg,
			_List_fromArray(
				[
					$elm$svg$Svg$Attributes$viewBox('0 0 24 24'),
					$elm$svg$Svg$Attributes$width('13'),
					$elm$svg$Svg$Attributes$height('13'),
					$elm$svg$Svg$Attributes$fill('none'),
					$elm$svg$Svg$Attributes$stroke('currentColor'),
					$elm$svg$Svg$Attributes$strokeWidth('2.2'),
					$elm$svg$Svg$Attributes$strokeLinecap('round'),
					$elm$svg$Svg$Attributes$strokeLinejoin('round')
				]),
			_List_fromArray(
				[
					A2(
					$elm$svg$Svg$path,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$d('M4 19.5A2.5 2.5 0 0 1 6.5 17H20')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$path,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$d('M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z')
						]),
					_List_Nil)
				]))
		]));
var $author$project$View$viewSearch = function (state) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel list-panel'),
				$elm$html$Html$Attributes$classList(
				_List_fromArray(
					[
						_Utils_Tuple2('has-query', state.bt !== '')
					]))
			]),
		_List_fromArray(
			[
				$author$project$MapLayer$viewManualButton,
				A2(
				$elm$html$Html$input,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$type_('text'),
						$elm$html$Html$Attributes$class('search-box'),
						$elm$html$Html$Attributes$placeholder('Hľadať ...'),
						$elm$html$Html$Attributes$value(state.bt),
						$elm$html$Html$Events$onInput(state.bi)
					]),
				_List_Nil),
				A2(
				$elm$html$Html$ul,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('town-list')
					]),
				A2(
					$elm$core$List$map,
					function (i) {
						return A2(
							$elm$html$Html$li,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$classList(
									_List_fromArray(
										[
											_Utils_Tuple2(
											'active',
											A2($author$project$Types$isSamePlace, state.x, i))
										])),
									A2(
									$elm$html$Html$Events$preventDefaultOn,
									'mousedown',
									$elm$json$Json$Decode$succeed(
										_Utils_Tuple2(
											state.bj(i),
											true)))
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$span,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(i.T)
										])),
									A2(
									$elm$html$Html$small,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(
											$author$project$Types$placeKind(i) + (' • ' + i.aC))
										]))
								]));
					},
					A2($elm$core$List$take, 80, state.a3)))
			]));
};
var $elm$html$Html$a = _VirtualDom_node('a');
var $elm$html$Html$h2 = _VirtualDom_node('h2');
var $elm$html$Html$Attributes$href = function (url) {
	return A2(
		$elm$html$Html$Attributes$stringProperty,
		'href',
		_VirtualDom_noJavaScriptUri(url));
};
var $elm$html$Html$Events$onClick = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'click',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$html$Html$Attributes$rel = _VirtualDom_attribute('rel');
var $elm$html$Html$Attributes$target = $elm$html$Html$Attributes$stringProperty('target');
var $author$project$View$viewTitleNav = function (state) {
	var wikiUrl = function (u) {
		return (u !== '') ? $elm$core$Maybe$Just(u) : state.x.bE;
	}(
		A2(
			$elm$core$Maybe$withDefault,
			'',
			A2(
				$elm$core$Maybe$map,
				function ($) {
					return $.bq;
				},
				A2(
					$elm$core$Maybe$andThen,
					$elm$core$Basics$identity,
					A2($elm$core$Dict$get, state.x.T, state.z)))));
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('title-nav-row')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$button,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$type_('button'),
						$elm$html$Html$Attributes$class('nav-arrow-btn nav-arrow-prev'),
						$elm$html$Html$Attributes$title('Predchádzajúce mesto / obec (←)'),
						$elm$html$Html$Events$onClick(
						state.bk(-1))
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('←')
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel selected-title-panel')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$h2,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('town-title')
							]),
						_List_fromArray(
							[
								function () {
								if (!wikiUrl.$) {
									var url = wikiUrl.a;
									return A2(
										$elm$html$Html$a,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('town-wiki-link'),
												$elm$html$Html$Attributes$href(url),
												$elm$html$Html$Attributes$target('_blank'),
												$elm$html$Html$Attributes$rel('noopener noreferrer'),
												$elm$html$Html$Attributes$title('Otvoriť ' + (state.x.T + ' na Wikipédii'))
											]),
										_List_fromArray(
											[
												$elm$html$Html$text(state.x.T)
											]));
								} else {
									return $elm$html$Html$text(state.x.T);
								}
							}()
							])),
						A2(
						$elm$html$Html$p,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('town-region')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								$author$project$Types$placeKind(state.x) + (' • ' + state.x.aC))
							]))
					])),
				A2(
				$elm$html$Html$button,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$type_('button'),
						$elm$html$Html$Attributes$class('nav-arrow-btn nav-arrow-next'),
						$elm$html$Html$Attributes$title('Nasledujúce mesto / obec (→)'),
						$elm$html$Html$Events$onClick(
						state.bk(1))
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('→')
					]))
			]));
};
var $author$project$View$view = function (state) {
	var _v0 = A2(
		$elm$core$List$partition,
		function (p) {
			return p.a9 || (_Utils_eq(
				p.aM,
				$elm$core$Maybe$Just('city')) || _Utils_eq(
				p.aM,
				$elm$core$Maybe$Just('town')));
		},
		state.a3);
	var towns = _v0.a;
	var villages = _v0.b;
	return A2(
		$elm$html$Html$main_,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('layout')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$section,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('left-col')
					]),
				_List_fromArray(
					[
						A3($author$project$View$viewMap, state, towns, villages),
						$author$project$View$viewTitleNav(state),
						$author$project$View$viewErbFlagPanel(state),
						$author$project$View$viewSearch(state)
					])),
				A2(
				$elm$html$Html$section,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('erb-stage')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('erb-frame')
							]),
						_List_fromArray(
							[
								$author$project$View$viewCoat(state)
							]))
					]))
			]));
};
var $author$project$Main$main = $elm$browser$Browser$element(
	{
		a7: $author$project$Main$init,
		bz: function (_v0) {
			return $elm$browser$Browser$Events$onKeyDown(
				$author$project$Filter$keyDecoder(
					{aY: $author$project$Main$CopyOverrides, aZ: $author$project$Main$CycleMaxTier, G: $author$project$Main$SetQuality, aJ: $author$project$Main$Step}));
		},
		bC: $author$project$Main$update,
		bD: function (m) {
			return $author$project$View$view(
				{
					l: m.l,
					a3: $author$project$Filter$filteredPlaces(m),
					o: m.o,
					L: m.L,
					F: m.F,
					bh: $author$project$Main$Hover,
					bi: $author$project$Main$Search,
					bj: $author$project$Main$Select,
					bk: $author$project$Main$Step,
					bl: $author$project$Main$ToggleNativeCoatSize,
					bt: m.bt,
					x: m.x,
					z: m.z
				});
		}
	});
_Platform_export({'Main':{'init':$author$project$Main$main($elm$json$Json$Decode$value)(0)}});}(this));