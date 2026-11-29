const SMALL_ARRAY_SIZE = 10;

export function isEmpty(item) {
  if (Array.isArray(item) || Buffer.isBuffer(item)) {
    return item.length === 0;
  } else if (isObject(item)) {
    return Object.keys(item).length === 0;
  } else {
    return true;
  }
}

export function isObject(value) {
  return value !== null && typeof value === 'object';
}

export function hasOwn(obj, prop) {
  return Object.prototype.hasOwnProperty.call(obj, prop);
}

// Quick and dirty check if an object is a plain object and not
// for example an instance of some class.
export function isPlainObject(value) {
  return (
    isObject(value) &&
    (!value.constructor || value.constructor === Object) &&
    (!value.toString || value.toString === Object.prototype.toString)
  );
}

export function isFunction(value) {
  return typeof value === 'function';
}

export function isRegExp(value) {
  return value instanceof RegExp;
}

export function isString(value) {
  return typeof value === 'string';
}

export function isNumber(value) {
  return typeof value === 'number';
}

export function asArray(value) {
  return Array.isArray(value) ? value : value !== undefined ? [value] : [];
}

export function asSingle(value) {
  return Array.isArray(value) ? value[0] : value;
}

export function uniqBy(items, keyGetter = null) {
  const map = new Map();

  for (let i = 0, l = items.length; i < l; ++i) {
    const item = items[i];
    const key = keyGetter !== null ? keyGetter(item) : item;

    map.set(key, item);
  }

  return Array.from(map.values());
}

export function groupBy(items, keyGetter = null) {
  const groups = new Map();

  for (const item of items) {
    const key = keyGetter !== null ? keyGetter(item) : item;
    let group = groups.get(key);

    if (!group) {
      group = [];
      groups.set(key, group);
    }

    group.push(item);
  }

  return groups;
}

export function omit(obj, keysToOmit) {
  keysToOmit = asArray(keysToOmit);

  const keys = Object.keys(obj);
  const out = {};

  for (let i = 0, l = keys.length; i < l; ++i) {
    const key = keys[i];

    if (!keysToOmit.includes(key)) {
      out[key] = obj[key];
    }
  }

  return out;
}

export function difference(arr1, arr2) {
  const arr2Set = new Set(arr2);
  const diff = [];

  for (let i = 0; i < arr1.length; ++i) {
    const value = arr1[i];

    if (!arr2Set.has(value)) {
      diff.push(value);
    }
  }

  return diff;
}

export function union(arr1, arr2) {
  if (arr1.length < SMALL_ARRAY_SIZE && arr2.length < SMALL_ARRAY_SIZE) {
    return unionSmall(arr1, arr2);
  } else {
    return unionGeneric(arr1, arr2);
  }
}

function unionSmall(arr1, arr2) {
  const all = [];

  for (let i = 0, l = arr1.length; i < l; ++i) {
    if (all.indexOf(arr1[i]) === -1) {
      all.push(arr1[i]);
    }
  }

  for (let i = 0, l = arr2.length; i < l; ++i) {
    if (all.indexOf(arr2[i]) === -1) {
      all.push(arr2[i]);
    }
  }

  return all;
}

function unionGeneric(arr1, arr2) {
  const all = new Set();

  for (let i = 0; i < arr1.length; ++i) {
    all.add(arr1[i]);
  }

  for (let i = 0; i < arr2.length; ++i) {
    all.add(arr2[i]);
  }

  return Array.from(all);
}

export function last(arr) {
  return arr[arr.length - 1];
}

export function upperFirst(str) {
  return str[0].toUpperCase() + str.substring(1);
}

export function values(obj) {
  if (isObject(obj)) {
    const keys = Object.keys(obj);
    const values = new Array(keys.length);

    for (let i = 0, l = keys.length; i < l; ++i) {
      values[i] = obj[keys[i]];
    }

    return values;
  } else {
    return [];
  }
}

export function once(func) {
  let called = false;
  let value = undefined;

  return function () {
    if (called === false) {
      called = true;
      value = func.apply(this, arguments);
    }

    return value;
  };
}

export function flatten(arrays) {
  const out = [];

  for (let i = 0, l = arrays.length; i < l; ++i) {
    const value = arrays[i];

    if (Array.isArray(value)) {
      for (let j = 0; j < value.length; ++j) {
        out.push(value[j]);
      }
    } else {
      out.push(value);
    }
  }

  return out;
}

export function get(obj, path) {
  for (let i = 0, l = path.length; i < l; ++i) {
    const key = path[i];

    if (!isObject(obj)) {
      return undefined;
    }

    obj = obj[key];
  }

  return obj;
}

export function set(obj, path, value) {
  const inputObj = obj;

  for (let i = 0, l = path.length - 1; i < l; ++i) {
    const key = path[i];

    if (!isSafeKey(key)) {
      return inputObj;
    }

    let child = obj[key];

    if (!isObject(child)) {
      const nextKey = path[i + 1];

      if (isNaN(nextKey)) {
        child = {};
      } else {
        child = [];
      }

      obj[key] = child;
    }

    obj = child;
  }

  if (path.length > 0 && isObject(obj)) {
    const key = path[path.length - 1];

    if (isSafeKey(key)) {
      obj[key] = value;
    }
  }

  return inputObj;
}

export function zipObject(keys, values) {
  const out = {};

  for (let i = 0, l = keys.length; i < l; ++i) {
    const key = keys[i];

    if (isSafeKey(key)) {
      out[key] = values[i];
    }
  }

  return out;
}

export function chunk(arr, chunkSize) {
  const out = [];

  for (let i = 0, l = arr.length; i < l; ++i) {
    const item = arr[i];

    if (out.length === 0 || out[out.length - 1].length === chunkSize) {
      out.push([]);
    }

    out[out.length - 1].push(item);
  }

  return out;
}

// Compare like the database would, but only use loose equality for non-JSON
// values, so that for example `1` and `'1'` are equal, but `false` and `[]`
// are not (#1874).
export function nonStrictEquals(value1, value2) {
  return (
    (!isJsonValue(value1) && !isJsonValue(value2) && value1 == value2) || jsonEquals(value1, value2)
  );
}

// Compare a value of a graph with the stored one as objection returns it, so
// that fetched graphs sent back compare equal on all databases, but without
// the conversions of `==`, which make e.g. `''` and `false` equal `0`: Values
// of the same type are compared with `===`, dates by time, also against
// strings and numbers, arrays, plain objects and buffers deeply, numbers and
// bigints with numeric strings and each other by value, as databases return
// e.g. `'1.50'` for decimals, and booleans with `1` and `0`, as MySQL and
// SQLite store them.
export function isSameValue(given, stored) {
  if (given instanceof Date || stored instanceof Date) {
    return getTime(given) === getTime(stored);
  } else if (Array.isArray(given) && Array.isArray(stored)) {
    return (
      given.length === stored.length && given.every((value, i) => isSameValue(value, stored[i]))
    );
  } else if (isPlainObject(given) && isPlainObject(stored)) {
    const keys = Object.keys(given);
    return (
      keys.length === Object.keys(stored).length &&
      keys.every((key) => isSameValue(given[key], stored[key]))
    );
  } else if (Buffer.isBuffer(given) && Buffer.isBuffer(stored)) {
    return given.equals(stored);
  } else if (typeof given === typeof stored) {
    return given === stored;
  } else if (typeof given === 'boolean' || typeof stored === 'boolean') {
    return (isNumber(given) || isNumber(stored)) && Number(given) === Number(stored);
  } else if (typeof given === 'bigint' || typeof stored === 'bigint') {
    // Exactly, as only integers can equal a bigint:
    const [bigint, other] = typeof given === 'bigint' ? [given, stored] : [stored, given];
    return (
      (Number.isInteger(other) || (isString(other) && INTEGER_STRING.test(other))) &&
      BigInt(other) === bigint
    );
  } else {
    return isNumeric(given) && isNumeric(stored) && Number(given) === Number(stored);
  }
}

// Plain decimal literals, without the empty strings, whitespace, hex and
// `Infinity` that `Number()` also converts:
const NUMERIC_STRING = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
const INTEGER_STRING = /^[+-]?\d+$/;

function isNumeric(value) {
  return isNumber(value) || (isString(value) && NUMERIC_STRING.test(value));
}

// The time of a date, or of a string or number that parses as one, and `NaN`
// for everything else, which equals nothing:
function getTime(value) {
  return value instanceof Date || isString(value) || isNumber(value)
    ? new Date(value).getTime()
    : NaN;
}

function isJsonValue(value) {
  return Array.isArray(value) || isPlainObject(value);
}

export function jsonEquals(val1, val2) {
  return jsonEqualsBase(val1, val2, compareStrict);
}

function jsonEqualsBase(val1, val2, compare) {
  if (val1 === val2) {
    return true;
  }

  return jsonEqualsSlowPath(val1, val2, compare);
}

function jsonEqualsSlowPath(val1, val2, compare) {
  const type1 = typeof val1;
  const type2 = typeof val2;

  const isNonNullObject1 = type1 === 'object' && !compare(val1, null);
  const isNonNullObject2 = type2 === 'object' && !compare(val2, null);

  if (isNonNullObject1 && isNonNullObject2) {
    const isArray1 = Array.isArray(val1);
    const isArray2 = Array.isArray(val2);

    if (isArray1 && isArray2) {
      return jsonEqualsArray(val1, val2, compare);
    } else if (!isArray1 && !isArray2) {
      return jsonEqualsObject(val1, val2, compare);
    } else {
      return false;
    }
  } else if (isNonNullObject1 !== isNonNullObject2) {
    return false;
  } else {
    return compare(val1, val2);
  }
}

function jsonEqualsArray(arr1, arr2, compare) {
  if (arr1.length !== arr2.length) {
    return false;
  }

  for (let i = 0, l = arr1.length; i < l; ++i) {
    if (!jsonEqualsBase(arr1[i], arr2[i], compare)) {
      return false;
    }
  }

  return true;
}

function jsonEqualsObject(obj1, obj2, compare) {
  if (obj1.constructor === Date && obj2.constructor === Date) {
    return equalsDate(obj1, obj2);
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (let i = 0, l = keys1.length; i < l; ++i) {
    const key = keys1[i];

    if (!jsonEqualsBase(obj1[key], obj2[key], compare)) {
      return false;
    }
  }

  return true;
}

function equalsDate(date1, date2) {
  return date1.getTime() === date2.getTime();
}

function compareStrict(val1, val2) {
  return val1 === val2;
}

export function isSafeKey(key) {
  return isNumber(key) || (isString(key) && key !== '__proto__');
}

export function mergeMaps(map1, map2) {
  const map = new Map(map1);

  if (map2) {
    for (const key of map2.keys()) {
      map.set(key, map2.get(key));
    }
  }

  return map;
}

// Returns the tag of `value` like `Object.prototype.toString()`, but ignores a
// `Symbol.toStringTag` that can be overwritten, like lodash's `baseGetTag()`.
// Objects that define a writable tag, like decimal.js numbers, are plain
// objects then, while built-ins like `URL` keep their own tag.
function getRawTag(value) {
  const tag = Object.prototype.toString.call(value);

  if (!(Symbol.toStringTag in value)) {
    return tag;
  }

  const isOwn = Object.prototype.hasOwnProperty.call(value, Symbol.toStringTag);
  const ownTag = value[Symbol.toStringTag];

  try {
    value[Symbol.toStringTag] = undefined;
  } catch (err) {
    return tag;
  }

  const rawTag = Object.prototype.toString.call(value);

  if (isOwn) {
    value[Symbol.toStringTag] = ownTag;
  } else {
    delete value[Symbol.toStringTag];
  }

  return rawTag;
}

// Clones `value` deeply, like lodash's `cloneDeep()`: plain objects and class
// instances keep their prototype and get copies of their own enumerable
// properties, symbols included. Arrays, dates, regular expressions, maps,
// sets, buffers, typed arrays and array buffers are copied, circular
// references are kept. Anything else, like functions, errors and built-ins
// with internal state like `URL`, is kept as it is.
export function cloneDeep(value, clones = new Map()) {
  if (!isObject(value)) {
    return value;
  } else if (clones.has(value)) {
    return clones.get(value);
  }

  const Ctor = value.constructor;
  const tag = getRawTag(value);
  let copy;

  if (tag === '[object Object]') {
    copy = Object.create(Object.getPrototypeOf(value));
    clones.set(value, copy);

    for (const key of Object.keys(value)) {
      const item = cloneDeep(value[key], clones);

      if (key === '__proto__') {
        // Assigning it would set the prototype instead of the property.
        Object.defineProperty(copy, key, {
          value: item,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      } else {
        copy[key] = item;
      }
    }

    for (const symbol of Object.getOwnPropertySymbols(value)) {
      if (Object.prototype.propertyIsEnumerable.call(value, symbol)) {
        copy[symbol] = cloneDeep(value[symbol], clones);
      }
    }
  } else if (tag === '[object Array]') {
    copy = new Ctor(value.length);
    clones.set(value, copy);

    for (let i = 0, l = value.length; i < l; ++i) {
      copy[i] = cloneDeep(value[i], clones);
    }
  } else if (Buffer.isBuffer(value)) {
    copy = Buffer.from(value);
  } else if (tag === '[object DataView]') {
    copy = new Ctor(value.buffer.slice(0), value.byteOffset, value.byteLength);
  } else if (ArrayBuffer.isView(value)) {
    copy = value.slice();
  } else if (tag === '[object ArrayBuffer]') {
    copy = value.slice(0);
  } else if (tag === '[object Date]') {
    copy = new Ctor(+value);
  } else if (tag === '[object RegExp]') {
    copy = new Ctor(value.source, value.flags);
    copy.lastIndex = value.lastIndex;
  } else if (tag === '[object Map]') {
    copy = new Ctor();
    clones.set(value, copy);
    value.forEach((item, key) => copy.set(key, cloneDeep(item, clones)));
  } else if (tag === '[object Set]') {
    copy = new Ctor();
    clones.set(value, copy);
    value.forEach((item) => copy.add(cloneDeep(item, clones)));
  } else {
    return value;
  }

  clones.set(value, copy);
  return copy;
}
