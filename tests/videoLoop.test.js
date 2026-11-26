import test from 'node:test';
import assert from 'node:assert/strict';
import { validateVideoFile, validateTeaserDuration, isFastStartMp4, MAX_SOURCE_BYTES, MAX_TEASER_BYTES, MIN_TEASER_SECONDS, MAX_TEASER_SECONDS } from '../src/utils/videoLoop.js';
import { transformContentToBackend } from '../src/services/adminTransformers.js';
import { validateDraft } from '../src/utils/adminPresentation.js';
import { moduleConfigs } from '../src/data/adminData.js';
test('video upload accepts MP4, MOV and WebM sources and rejects invalid ones', () => {
  for (const file of [{name:'a.mov',type:'video/quicktime',size:1},{name:'x.mp4',type:'video/mp4',size:10},{name:'x.webm',type:'video/webm',size:10},{name:'x.MOV',type:'',size:10},{name:'x.mov',type:'video/mp4',size:10},{name:'x.mp4',type:'video/mp4',size:MAX_SOURCE_BYTES}]) assert.doesNotThrow(()=>validateVideoFile(file));
  for (const file of [{name:'x.mp4',type:'text/html',size:10},{name:'x.png',type:'image/png',size:10},{name:'x.txt',type:'',size:10},{name:'x.mp4',type:'video/mp4',size:0},{name:'x.mp4',type:'video/mp4',size:MAX_SOURCE_BYTES+1}]) assert.throws(()=>validateVideoFile(file));
  assert.throws(()=>validateVideoFile({name:'x.png',type:'image/png',size:1}),/Chọn file video \(MP4, MOV hoặc WebM\)\./);
  assert.throws(()=>validateVideoFile({name:'x.mp4',type:'video/mp4',size:MAX_SOURCE_BYTES+1}),/Video gốc tối đa 500 MB\. Hãy chọn file nhỏ hơn\./);
  assert.equal(MAX_SOURCE_BYTES,500*1024*1024);
  assert.equal(MAX_TEASER_BYTES,15*1024*1024);
  assert.equal(MIN_TEASER_SECONDS,10);
  assert.equal(MAX_TEASER_SECONDS,20.5);
});

test('teaser duration must be within 10 to 20.5 seconds', () => {
  for (const d of [10,15,20.5]) assert.doesNotThrow(()=>validateTeaserDuration(d));
  for (const d of [9.9,20.6,NaN]) assert.throws(()=>validateTeaserDuration(d),/10–20 giây/);
});

const box = (type, size, largesize = false) => {
  const header = largesize ? 16 : 8;
  const bytes = new Uint8Array(Math.max(size, header));
  const view = new DataView(bytes.buffer);
  view.setUint32(0, largesize ? 1 : size);
  for (let i = 0; i < 4; i += 1) bytes[4 + i] = type.charCodeAt(i);
  if (largesize) view.setBigUint64(8, BigInt(size));
  return bytes;
};
const concat = (...parts) => { const out = new Uint8Array(parts.reduce((n,p)=>n+p.length,0)); let o = 0; for (const p of parts) { out.set(p,o); o += p.length; } return out; };

test('isFastStartMp4 detects moov before mdat', () => {
  assert.equal(isFastStartMp4(concat(box('ftyp',24),box('moov',100),box('mdat',200))),true);
  assert.equal(isFastStartMp4(concat(box('ftyp',24),box('free',16),box('mdat',200),box('moov',100))),false);
  assert.equal(isFastStartMp4(box('ftyp',24)),false);
  assert.equal(isFastStartMp4(concat(box('ftyp',24),new Uint8Array([0,0,0,4,0x6d,0x6f,0x6f,0x76]))),false);
  assert.equal(isFastStartMp4(concat(box('ftyp',24),box('free',40,true),box('moov',100),box('mdat',200))),true);
  assert.equal(isFastStartMp4(new Uint8Array(0)),false);
});

test('precut clip saves clear obsolete trim bounds and do not reject shorter replacement clips', () => {
  const draft = { title:'Video',label:'NEW VIDEO',status:'Draft',videoUrl:'https://youtu.be/upC0R-u8XhQ',teaserUrl:'/api/video-media/fixture.mp4',teaserStartSeconds:10,teaserEndSeconds:25 };
  assert.deepEqual(validateDraft(moduleConfigs.video.fields,draft,'video',5),{});
  const payload = transformContentToBackend('video',draft);
  assert.equal(payload.teaserStartSeconds,null);
  assert.equal(payload.teaserEndSeconds,null);
  assert.equal(payload.teaserUrl,draft.teaserUrl);
  assert.deepEqual(validateDraft(moduleConfigs.video.fields,{...draft,teaserUrl:''},'video'),{});
});
