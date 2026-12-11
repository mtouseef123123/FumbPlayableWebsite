(function (root) {
  'use strict';

  const mp3 = /^data:audio\/mpeg;base64,[A-Za-z0-9+/]+={0,2}$/;

  function fromBase64(text) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
    const binary = atob(text);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
    return bytes;
  }

  function toBase64(bytes) {
    if (bytes.toBase64) return bytes.toBase64();
    const chunks = [];
    for (let index = 0; index < bytes.length; index += 8192) {
      chunks.push(String.fromCharCode(...bytes.subarray(index, index + 8192)));
    }
    return btoa(chunks.join(''));
  }

  function adapterChunks(html) {
    const pattern = /<script\s+data-id="adapter-zip-(\d+)"\s*>\s*window\.__adapter_zip__(\+?=)"([A-Za-z0-9+/=]+)";\s*<\/script>/g;
    const chunks = [...html.matchAll(pattern)];
    if (!chunks.length || chunks.some((chunk, index) => Number(chunk[1]) !== index
        || chunk[2] !== (index === 0 ? '=' : '+=')
        || (index !== 0 && html.slice(chunks[index - 1].index + chunks[index - 1][0].length, chunk.index).trim()))) return null;
    return chunks;
  }

  async function bake(html) {
    const parsed = root.PlayableConfigEditor.read(html);
    const slots = parsed.fields.filter(field => field.type === 'audio');
    const uploads = slots.filter(field => typeof field.value === 'string' && mp3.test(field.value));
    const unchanged = { html, replaced: 0, embedded: uploads.length };
    if (!uploads.length || typeof CompressionStream !== 'function' || typeof DecompressionStream !== 'function') return unchanged;
    if (!uploads.some(field => field.assetUuid)) return unchanged;
    const chunks = adapterChunks(html);
    if (!chunks) return unchanged;

    try {
      const binary = fromBase64(chunks.map(chunk => chunk[3]).join(''));
      const inflated = new Blob([binary]).stream().pipeThrough(new DecompressionStream('deflate'));
      const assets = JSON.parse(await new Response(inflated).text());
      if (!assets || typeof assets !== 'object' || Array.isArray(assets)) return unchanged;

      const keys = Object.keys(assets);
      const clear = Object.create(null);
      for (const field of uploads) {
        const uuid = field.assetUuid;
        if (!uuid || slots.filter(slot => slot.assetUuid === uuid).length !== 1) continue;
        const suffix = '/native/' + uuid.slice(0, 2) + '/' + uuid + '.mp3';
        const matches = keys.filter(key => key.startsWith('assets/') && key.endsWith(suffix));
        if (matches.length !== 1 || typeof assets[matches[0]] !== 'string' || !mp3.test(assets[matches[0]])) continue;
        assets[matches[0]] = field.value;
        clear[field.key] = null;
      }
      const replaced = Object.keys(clear).length;
      if (!replaced) return unchanged;

      const compressed = new Blob([JSON.stringify(assets)]).stream().pipeThrough(new CompressionStream('deflate'));
      const packed = toBase64(new Uint8Array(await new Response(compressed).arrayBuffer()));
      const scripts = [];
      // Match the adapter's per-script payload size.
      const chunkSize = 1677722;
      for (let start = 0, index = 0; start < packed.length; start += chunkSize, index++) {
        const operator = index === 0 ? '=' : '+=';
        scripts.push('<script data-id="adapter-zip-' + index + '">window.__adapter_zip__'
          + operator + '"' + packed.slice(start, start + chunkSize) + '";</script>');
      }
      const last = chunks[chunks.length - 1];
      const repacked = html.slice(0, chunks[0].index) + scripts.join('') + html.slice(last.index + last[0].length);
      return { html: root.PlayableConfigEditor.update(repacked, clear), replaced, embedded: uploads.length - replaced };
    } catch {
      // Keep the configured HTML usable for older or differently packed exports.
      return unchanged;
    }
  }

  root.PackedPlayableAudio = { bake };
})(typeof window === 'undefined' ? globalThis : window);
