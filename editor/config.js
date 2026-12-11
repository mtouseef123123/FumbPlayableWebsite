(function (root) {
  'use strict';
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const primitiveTypes = ['number', 'boolean', 'string'];
  function assignment(body, variable) {
    const pattern = new RegExp('(?:^|[;\\s])window\\.' + variable + '\\s*=\\s*', 'g');
    const match = pattern.exec(body);
    if (!match) return null;
    const start = match.index + match[0].length;
    if (body[start] !== '{') throw new Error(variable + ' must contain a JSON object.');
    let depth = 0, quoted = false, escaped = false, end = start;
    for (; end < body.length; end++) {
      const character = body[end];
      if (quoted) {
        if (escaped) escaped = false;
        else if (character === '\\') escaped = true;
        else if (character === '"') quoted = false;
      } else if (character === '"') quoted = true;
      else if (character === '{' || character === '[') depth++;
      else if (character === '}' || character === ']') { if (--depth === 0) { end++; break; } }
    }
    let value;
    try { value = JSON.parse(body.slice(start, end)); } catch { throw new Error(variable + ' contains invalid JSON.'); }
    if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error(variable + ' must be a JSON object.');
    pattern.lastIndex = end;
    if (pattern.exec(body)) throw new Error('Multiple ' + variable + ' assignments found.');
    return { value, start, end };
  }
  function label(key) {
    const text = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  function inferGroup(key, type) {
    if (/redirect|MraidManager|storeUrl/i.test(key)) return 'Redirect';
    if (type === 'image' || key.startsWith('image.')) return 'Images';
    if (/sound|audio|volume/i.test(key)) return 'Audio';
    if (/coin|reward|currency|balance/i.test(key)) return 'Rewards';
    if (type === 'color' || /color|tint/i.test(key)) return 'Colors';
    if (/hint|tutorial/i.test(key)) return 'Hints';
    if (/shake|vignette|heart|lifes/i.test(key)) return 'Effects';
    if (/ArrowBoard|board|grid/i.test(key)) return 'Board';
    if (/intro|movement|pullback|launch|escapeSpeed/i.test(key)) return 'Movement';
    return 'Gameplay';
  }
  function describe(config, metadata) {
    return Object.entries(config).map(([key, value]) => {
      const candidate = own(metadata, key) ? metadata[key] : null;
      const meta = candidate && typeof candidate === 'object' && !Array.isArray(candidate) ? candidate : {};
      const inferred = value === null ? null : typeof value;
      const declared = meta.type === 'text' ? 'string' : meta.type;
      const special = ['color', 'image', 'audio'].includes(declared);
      const editable = special ? value === null || typeof value === 'string' : value === null ? (!declared || primitiveTypes.includes(declared)) : primitiveTypes.includes(inferred) && (!declared || declared === inferred);
      return {
        key, value, label: typeof meta.label === 'string' ? meta.label : label(key),
        description: typeof meta.description === 'string' ? meta.description : '',
        websiteTab: typeof meta.websiteTab === 'string' ? meta.websiteTab.trim() : '',
        group: typeof meta.group === 'string' && meta.group.trim() ? meta.group.trim() : inferGroup(key, declared || inferred),
        type: declared || inferred || 'number', chooseType: value === null && !declared,
        nullable: value === null || meta.nullable === true, editable,
        assetUuid: typeof meta.assetUuid === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(meta.assetUuid)
          ? meta.assetUuid : undefined,
        min: typeof meta.min === 'number' && Number.isFinite(meta.min) ? meta.min : undefined,
        max: typeof meta.max === 'number' && Number.isFinite(meta.max) ? meta.max : undefined,
        step: typeof meta.step === 'number' && meta.step > 0 && Number.isFinite(meta.step) ? meta.step : undefined
      };
    });
  }
  function read(html) {
    const blocks = Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi));
    const tagged = blocks.filter(block => /(?:^|\s)id\s*=\s*(["'])playable-config\1(?:\s|$)/i.test(block[1]));
    if (tagged.length !== 1) throw new Error(tagged.length ? 'Multiple playable-config blocks found. Import a build with exactly one settings block.' : 'Embedded settings not found. Import an HTML build containing a script with id="playable-config".');
    const block = tagged[0];
    const config = assignment(block[2], 'PLAYABLE_CONFIG');
    if (!config) throw new Error('The playable-config block needs window.PLAYABLE_CONFIG = { ...JSON... };');
    const metadata = blocks.map(item => assignment(item[2], 'PLAYABLE_FIELDS')).filter(Boolean);
    if (metadata.length > 1) throw new Error('Multiple PLAYABLE_FIELDS definitions found.');
    const offset = block.index + block[0].indexOf('>') + 1;
    return { config: config.value, fields: describe(config.value, metadata[0]?.value || {}), start: offset + config.start, end: offset + config.end };
  }
  function validate(field, value, type = field.type) {
    if (!field.editable) throw new Error(field.label + ' is read-only.');
    if (value === null && field.nullable) return;
    if (type === 'color') {
      if (type !== field.type || typeof value !== 'string' || !/^#[a-f\d]{6}([a-f\d]{2})?$/i.test(value)) throw new Error(field.label + ': use #RRGGBB or #RRGGBBAA.');
      return;
    }
    if (type === 'image') {
      if (type !== field.type || typeof value !== 'string' || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=\s]+$/.test(value)) throw new Error(field.label + ': choose a PNG, JPG, or WebP image.');
      return;
    }
    if (type === 'audio') {
      if (type !== field.type || typeof value !== 'string' || !/^data:audio\/mpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new Error(field.label + ': choose an MP3 file.');
      return;
    }
    if (!primitiveTypes.includes(type) || (!field.chooseType && type !== field.type) || typeof value !== type) throw new Error(field.label + ': enter a valid ' + field.type + '.');
    if (type === 'number') {
      if (!Number.isFinite(value)) throw new Error(field.label + ': enter a finite number.');
      if (field.min !== undefined && value < field.min) throw new Error(field.label + ': minimum is ' + field.min + '.');
      if (field.max !== undefined && value > field.max) throw new Error(field.label + ': maximum is ' + field.max + '.');
    }
  }
  function update(html, changes, types = {}) {
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)) throw new Error('Settings updates must be an object.');
    const parsed = read(html);
    const config = { ...parsed.config };
    for (const key of Object.keys(changes)) {
      const field = parsed.fields.find(field => field.key === key);
      if (!field) throw new Error('Unknown setting: ' + key);
      validate(field, changes[key], own(types, key) ? types[key] : field.type);
      Object.defineProperty(config, key, { value: changes[key], writable: true, enumerable: true, configurable: true });
    }
    const json = JSON.stringify(config).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return html.slice(0, parsed.start) + json + html.slice(parsed.end);
  }
  root.PlayableConfigEditor = { read, update, validate };
})(typeof window === 'undefined' ? globalThis : window);
