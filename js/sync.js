(function (global) {
  'use strict';

  var PREFIX = 'TAMA1-';
  var MAX_CODE = 65535;

  function bytesOf(text) {
    if (global.TextEncoder) return Array.prototype.slice.call(new global.TextEncoder().encode(text));
    var bytes = [];
    var encoded = encodeURIComponent(text);
    for (var i = 0; i < encoded.length; i += 1) {
      if (encoded[i] === '%') {
        bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16));
        i += 2;
      } else bytes.push(encoded.charCodeAt(i));
    }
    return bytes;
  }

  function textOf(bytes) {
    if (global.TextDecoder) return new global.TextDecoder().decode(new Uint8Array(bytes));
    var encoded = bytes.map(function (byte) {
      return '%' + byte.toString(16).padStart(2, '0');
    }).join('');
    return decodeURIComponent(encoded);
  }

  function toBase64Url(bytes) {
    var binary = '';
    for (var i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(value) {
    var normalized = String(value).replace(/-/g, '+').replace(/_/g, '/');
    while (normalized.length % 4) normalized += '=';
    var binary = atob(normalized);
    var bytes = [];
    for (var i = 0; i < binary.length; i += 1) bytes.push(binary.charCodeAt(i));
    return bytes;
  }

  function compress(bytes) {
    if (!bytes.length) return [];
    var dictionary = new Map();
    var next = 256;
    var width = 9;
    var word = String(bytes[0]);
    var output = [];
    var buffer = 0;
    var bits = 0;
    function emit(code) {
      buffer |= code << bits;
      bits += width;
      while (bits >= 8) {
        output.push(buffer & 255);
        buffer >>= 8;
        bits -= 8;
      }
    }
    function codeOf(value) {
      return value.indexOf(',') === -1 ? Number(value) : dictionary.get(value);
    }
    for (var i = 1; i < bytes.length; i += 1) {
      var combined = word + ',' + bytes[i];
      if (dictionary.has(combined)) { word = combined; continue; }
      emit(codeOf(word));
      dictionary.set(combined, next);
      next += 1;
      if (next === (1 << width) && width < 16) width += 1;
      word = String(bytes[i]);
      if (next > MAX_CODE) { dictionary = new Map(); next = 256; width = 9; }
    }
    emit(codeOf(word));
    if (bits) output.push(buffer & 255);
    return output;
  }

  function decompress(bytes) {
    if (!bytes.length) return [];
    var dictionary = [];
    for (var i = 0; i < 256; i += 1) dictionary[i] = String.fromCharCode(i);
    var next = 256;
    var width = 9;
    var position = 0;
    var buffer = 0;
    var bits = 0;
    function read() {
      while (bits < width && position < bytes.length) {
        buffer |= bytes[position] << bits;
        bits += 8;
        position += 1;
      }
      var code = buffer & ((1 << width) - 1);
      buffer >>= width;
      bits -= width;
      return code;
    }
    var word = String.fromCharCode(read());
    var output = word;
    while (position < bytes.length || bits >= width) {
      var code = read();
      var entry = code < 256 ? String.fromCharCode(code) : (dictionary[code] || word + word.charAt(0));
      output += entry;
      dictionary[next] = word + entry.charAt(0);
      next += 1;
      if (next + 1 === (1 << width) && width < 16) width += 1;
      word = entry;
      if (next + 1 > MAX_CODE) {
        dictionary = [];
        for (var reset = 0; reset < 256; reset += 1) dictionary[reset] = String.fromCharCode(reset);
        next = 256;
        width = 9;
      }
    }
    var result = [];
    for (var index = 0; index < output.length; index += 1) result.push(output.charCodeAt(index));
    return result;
  }

  function payloadOf(state) {
    var keys = [
      'version', 'createdAt', 'updatedAt', 'settings', 'lastExportAt', 'newYearCelebrated', 'coins', 'inventory', 'totals',
      'achievements', 'daily', 'weekly', 'garden', 'routine', 'ranking', 'buffs', 'careCalendar', 'streak',
      'tutorial', 'stickers', 'stickerDust', 'deals', 'focus', 'focusLog', 'moments', 'companions',
      'adventure', 'activeDecor', 'pets', 'activePetId', 'history', 'log'
    ];
    var payload = {};
    keys.forEach(function (key) {
      if (state && state[key] !== undefined) payload[key] = state[key];
    });
    if (Array.isArray(payload.log)) payload.log = payload.log.slice(0, 80);
    return payload;
  }

  function compactKeys(value, context) {
    if (Array.isArray(value)) return value.map(function (item) { return compactKeys(item, context); });
    if (!value || typeof value !== 'object') return value;
    var result = {};
    Object.keys(value).forEach(function (key) {
      var short = context.map[key];
      if (!short) {
        short = 'k' + context.list.length.toString(36);
        context.map[key] = short;
        context.list.push(key);
      }
      result[short] = compactKeys(value[key], context);
    });
    return result;
  }

  function expandKeys(value, list) {
    if (Array.isArray(value)) return value.map(function (item) { return expandKeys(item, list); });
    if (!value || typeof value !== 'object') return value;
    var result = {};
    Object.keys(value).forEach(function (key) {
      var index = /^k([0-9a-z]+)$/.exec(key);
      var original = index ? list[parseInt(index[1], 36)] : key;
      result[original || key] = expandKeys(value[key], list);
    });
    return result;
  }

  function encode(state) {
    if (!state || !Array.isArray(state.pets) || !state.pets.length) return '';
    var context = { list: [], map: {} };
    var payload = [context.list, compactKeys(payloadOf(state), context)];
    var json = JSON.stringify(payload);
    return PREFIX + toBase64Url(compress(bytesOf(json)));
  }

  function decode(code) {
    try {
      var text = String(code || '').trim();
      if (text.indexOf(PREFIX) === 0) text = text.slice(PREFIX.length);
      text = text.replace(/\s+/g, '');
      if (!text || !/^[A-Za-z0-9_-]+$/.test(text)) return null;
      var json = textOf(decompress(fromBase64Url(text)));
      var parts = JSON.parse(json);
      if (!Array.isArray(parts) || parts.length !== 2 || !Array.isArray(parts[0])) return null;
      var data = expandKeys(parts[1], parts[0]);
      var engine = global.TamaEngine;
      if (!engine) return data;
      if (engine.migrateState) {
        try { data = engine.migrateState(data); } catch (error) { return null; }
      }
      return engine.sanitizeSave ? engine.sanitizeSave(data) : data;
    } catch (error) {
      return null;
    }
  }

  function syncUrl(code) {
    var base = location.href.split('#')[0].split('?')[0];
    return base + '#sync=' + encodeURIComponent(String(code || '').trim());
  }

  function readSync() {
    var hash = String(location.hash || '');
    var match = hash.match(/(?:^#|&)sync=([^&]+)/);
    if (match) {
      try { return decodeURIComponent(match[1]); } catch (error) { return match[1]; }
    }
    var params = new URLSearchParams(location.search);
    return params.get('sync') || '';
  }

  global.TamaSync = {
    PREFIX: PREFIX,
    encode: encode,
    decode: decode,
    syncUrl: syncUrl,
    readSync: readSync,
    compress: compress,
    decompress: decompress
  };

  // ---- Sistema de presentes compartilhados ----
  var GIFT_PREFIX = 'GIFT1-';

  function bytesOfGiftText(text) {
    if (global.TextEncoder) return Array.prototype.slice.call(new global.TextEncoder().encode(text));
    var encoded = encodeURIComponent(text);
    var bytes = [];
    for (var i = 0; i < encoded.length; i += 1) {
      if (encoded[i] === '%') {
        bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16));
        i += 2;
      } else bytes.push(encoded.charCodeAt(i));
    }
    return bytes;
  }

  function textOfGiftBytes(bytes) {
    if (global.TextDecoder) return new global.TextDecoder().decode(new Uint8Array(bytes));
    var encoded = bytes.map(function (byte) {
      return '%' + byte.toString(16).padStart(2, '0');
    }).join('');
    return decodeURIComponent(encoded);
  }

  function toBase64UrlBytes(bytes) {
    var binary = '';
    for (var i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64UrlBytes(value) {
    var normalized = String(value).replace(/-/g, '+').replace(/_/g, '/');
    while (normalized.length % 4) normalized += '=';
    var binary = atob(normalized);
    var bytes = [];
    for (var i = 0; i < binary.length; i += 1) bytes.push(binary.charCodeAt(i));
    return bytes;
  }

  function encodeGift(itemId, itemName, itemQty) {
    if (!itemId) return '';
    var payload = JSON.stringify([itemId, itemName || '', itemQty || 1]);
    return GIFT_PREFIX + toBase64UrlBytes(compress(bytesOfGiftText(payload)));
  }

  function clampNum(value, fallback, min, max) {
    var parsed = Number(value);
    if (!isFinite(parsed)) parsed = fallback;
    return Math.min(max, Math.max(min, parsed));
  }

  function decodeGift(code) {
    try {
      var text = String(code || '').trim();
      if (text.indexOf(GIFT_PREFIX) === 0) text = text.slice(GIFT_PREFIX.length);
      text = text.replace(/\s+/g, '');
      if (!text || !/^[A-Za-z0-9_-]+$/.test(text)) return null;
      var json = textOfGiftBytes(decompress(fromBase64UrlBytes(text)));
      var parts = JSON.parse(json);
      if (!Array.isArray(parts) || parts.length < 1 || !parts[0]) return null;
      return {
        itemId: parts[0],
        itemName: parts[1] || '',
        itemQty: Math.floor(clampNum(parts[2], 1, 1, 99)) || 1
      };
    } catch (error) {
      return null;
    }
  }

  global.TamaSync.encodeGift = encodeGift;
  global.TamaSync.decodeGift = decodeGift;
  global.TamaSync.GIFT_PREFIX = GIFT_PREFIX;
})(window);
