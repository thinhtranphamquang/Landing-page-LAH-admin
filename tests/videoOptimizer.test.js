import test from 'node:test';
import assert from 'node:assert/strict';
import { optimizeTeaser, TeaserOptimizeError, TEASER_PROFILES } from '../src/services/videoOptimizer.js';
import { MAX_TEASER_BYTES } from '../src/utils/videoLoop.js';

const box = (type, size) => {
  const bytes = new Uint8Array(size);
  new DataView(bytes.buffer).setUint32(0, size);
  for (let i = 0; i < 4; i += 1) bytes[4 + i] = type.charCodeAt(i);
  return bytes;
};
const mp4 = (...types) => new Blob(types.map(type => box(type, type === 'ftyp' ? 24 : 64)), { type: 'video/mp4' });
const fastStart = () => mp4('ftyp', 'moov', 'mdat');
const notFastStart = () => mp4('ftyp', 'mdat', 'moov');
const source = new File([new Uint8Array(32)], 'clip.mov', { type: 'video/quicktime' });
const unreadableInput = () => Object.assign(new Error('decode failed'), { name: 'UnreadableInput' });
const fakeDeps = (results, canEncode = true) => {
  const calls = [];
  return {
    calls,
    canEncode: async () => canEncode,
    convert: async (file, profile, options) => {
      calls.push({ file, profile, options });
      const next = results[calls.length - 1];
      if (next instanceof Error) throw next;
      return typeof next === 'function' ? next(options) : next;
    },
  };
};

test('teaser profiles are 1080p/3 Mbps then 720p/2 Mbps', () => {
  assert.deepEqual(TEASER_PROFILES, [{ height: 1080, bitrate: 3_000_000 }, { height: 720, bitrate: 2_000_000 }]);
});

test('unsupported browser rejects before converting', async () => {
  const deps = fakeDeps([], false);
  await assert.rejects(optimizeTeaser(source, {}, deps), error => {
    assert.ok(error instanceof TeaserOptimizeError);
    assert.equal(error.code, 'UNSUPPORTED_BROWSER');
    assert.equal(error.message, 'Trình duyệt này không tối ưu được video. Hãy mở Admin bằng Chrome hoặc Edge bản mới.');
    return true;
  });
  assert.equal(deps.calls.length, 0);
});

test('falls back to the 720p profile when the first conversion throws', async () => {
  const deps = fakeDeps([new Error('encoder crashed'), fastStart()]);
  const progress = [];
  const result = await optimizeTeaser(source, { onProgress: value => progress.push(value) }, deps);
  assert.ok(result instanceof File);
  assert.equal(result.name, 'teaser.mp4');
  assert.equal(result.type, 'video/mp4');
  assert.equal(result.size, fastStart().size);
  assert.deepEqual(deps.calls.map(call => call.profile), [TEASER_PROFILES[0], TEASER_PROFILES[1]]);
  assert.equal(deps.calls[0].file, source);
  deps.calls[1].options.onProgress(42);
  assert.equal(progress.at(-1), 42);
});

test('both profiles throwing gives FAILED', async () => {
  const deps = fakeDeps([new Error('one'), new Error('two')]);
  await assert.rejects(optimizeTeaser(source, {}, deps), error => {
    assert.equal(error.code, 'FAILED');
    assert.equal(error.message, 'Không tối ưu được video này. Hãy xuất lại sang MP4 (H.264) rồi thử lại.');
    return true;
  });
  assert.equal(deps.calls.length, 2);
});

test('unreadable input gives UNREADABLE without retrying', async () => {
  const deps = fakeDeps([unreadableInput(), fastStart()]);
  await assert.rejects(optimizeTeaser(source, {}, deps), error => {
    assert.equal(error.code, 'UNREADABLE');
    assert.equal(error.message, 'Trình duyệt không đọc được video này. Hãy xuất lại sang MP4 (H.264) rồi thử lại.');
    return true;
  });
  assert.equal(deps.calls.length, 1);
});

test('output that is not faststart or too large tries the next profile, then FAILED', async () => {
  const tooLarge = new Blob([fastStart(), new Uint8Array(MAX_TEASER_BYTES)], { type: 'video/mp4' });
  for (const results of [[notFastStart(), notFastStart()], [tooLarge, tooLarge], [notFastStart(), tooLarge]]) {
    const deps = fakeDeps(results);
    await assert.rejects(optimizeTeaser(source, {}, deps), { code: 'FAILED' });
    assert.equal(deps.calls.length, 2);
  }
  const recovered = fakeDeps([tooLarge, fastStart()]);
  assert.equal((await optimizeTeaser(source, {}, recovered)).size, fastStart().size);
});

test('output of exactly MAX_TEASER_BYTES is accepted', async () => {
  const head = await fastStart().arrayBuffer();
  const exact = new Blob([head, new Uint8Array(MAX_TEASER_BYTES - head.byteLength)]);
  assert.equal((await optimizeTeaser(source, {}, fakeDeps([exact]))).size, MAX_TEASER_BYTES);
});

test('abort rejects with AbortError and is not wrapped', async () => {
  const controller = new AbortController();
  const deps = fakeDeps([({ signal }) => {
    assert.equal(signal, controller.signal);
    controller.abort();
    throw new Error('conversion canceled');
  }]);
  await assert.rejects(optimizeTeaser(source, { signal: controller.signal }, deps), error => {
    assert.equal(error.name, 'AbortError');
    assert.ok(!(error instanceof TeaserOptimizeError));
    return true;
  });
  assert.equal(deps.calls.length, 1);

  const already = new AbortController(); already.abort();
  const idle = fakeDeps([fastStart()]);
  await assert.rejects(optimizeTeaser(source, { signal: already.signal }, idle), { name: 'AbortError' });
  assert.equal(idle.calls.length, 0);

  const late = new AbortController();
  const finished = fakeDeps([() => { late.abort(); return fastStart(); }]);
  await assert.rejects(optimizeTeaser(source, { signal: late.signal }, finished), { name: 'AbortError' });
});
