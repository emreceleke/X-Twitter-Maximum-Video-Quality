(() => {
  'use strict';
  function highest(text) {
    if (!text.startsWith('#EXTM3U') || !text.includes('#EXT-X-STREAM-INF:')) return text;
    const lines = text.split(/\r?\n/);
    const variants = [];
    for (let i = 0; i < lines.length; ++i) {
      if (!lines[i].startsWith('#EXT-X-STREAM-INF:')) continue;
      const attrs = lines[i].slice(18);
      const size = /(?:^|,)\s*RESOLUTION=(\d+)x(\d+)/i.exec(attrs);
      if (!size || !lines[i+1]?.trim() || lines[i+1].trim().startsWith('#')) return text;
      const area = Number(size[1]) * Number(size[2]);
      if (!area) return text;
      const bitrate = Number(/(?:^|,)\s*BANDWIDTH=(\d+)/.exec(attrs)?.[1] || 0);
      variants.push({i, area, bitrate});
      ++i;
    }
    if (variants.length < 2) return text;
    variants.sort((a,b) => b.area - a.area || b.bitrate - a.bitrate);
    const skip = new Set(variants.slice(1).flatMap(v => [v.i, v.i+1]));
    return lines.filter((_,i) => !skip.has(i)).join('\n');
  }

  const playlist = url => /^https:\/\/video\.twimg\.com\/[^?#]*\.m3u8(?:[?#]|$)/i.test(url);
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  function filter(body) {
    try {
      if (typeof body === 'string') return highest(body);
      if (body instanceof ArrayBuffer) {
        const text = decoder.decode(body);
        const selected = highest(text);
        if (selected !== text) return encoder.encode(selected).buffer;
      }
    } catch { /* Preserve the original response on unexpected formats. */ }
    return body;
  }

  // Read at consumption time so fetch metadata, cloning and aborts stay native.
  for (const key of ['text','arrayBuffer']) {
    const original = Response.prototype[key];
    Response.prototype[key] = function (...args) {
      const pending = original.apply(this,args);
      return playlist(this.url) ? pending.then(filter) : pending;
    };
  }

  // Some HLS loaders use XHR and read the same response more than once.
  const cache = new WeakMap();
  for (const key of ['response','responseText']) {
    const proto = XMLHttpRequest.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto,key);
    if (!descriptor?.configurable || !descriptor.get) continue;
    Object.defineProperty(proto,key,{
      ...descriptor,
      get() {
        const body = descriptor.get.call(this);
        if (this.readyState !== 4 || !playlist(this.responseURL)) return body;
        const previous = cache.get(this);
        if (previous && previous.body === body) return previous.selected;
        const selected = filter(body);
        cache.set(this,{body,selected});
        return selected;
      }
    });
  }
})();
