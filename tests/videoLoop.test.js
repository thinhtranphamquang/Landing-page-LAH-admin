import test from 'node:test';
import assert from 'node:assert/strict';
import { parseVideoTime, formatVideoTime, videoLoopError, validateVideoFile } from '../src/utils/videoLoop.js';
import { transformContentToBackend } from '../src/services/adminTransformers.js';
import { validateDraft } from '../src/utils/adminPresentation.js';
import { moduleConfigs } from '../src/data/adminData.js';
test('video timestamps accept minutes/seconds, preserve zero and decimals, reject malformed values', () => {
  assert.equal(parseVideoTime('01:20.50'), 80.5);
  assert.equal(parseVideoTime('1:02:03'), 3723);
  assert.equal(parseVideoTime('0'), 0);
  assert.equal(parseVideoTime(''), null);
  for (const bad of ['-1','1:60','NaN','1:2:3:4','abc']) assert.ok(Number.isNaN(parseVideoTime(bad)));
  assert.equal(parseVideoTime(formatVideoTime(80.5)), 80.5);
  const payload = transformContentToBackend('video', { teaserStartSeconds: '0:05.5', teaserEndSeconds: '0:17.5' });
  assert.deepEqual(payload, { teaserStartSeconds: 5.5, teaserEndSeconds: 17.5 });
  assert.deepEqual(transformContentToBackend('video', { teaserStartSeconds: '', teaserEndSeconds: null }), { teaserStartSeconds: null, teaserEndSeconds: null });
});
test('loop validation rejects inverted, missing, oversized and out-of-video ranges before save', () => {
  for (const [a,b,d] of [[5,4,20],[0,61,100],[0,0.5,20],[0,null,20],[10,25,20],['bad',20,30]]) assert.ok(videoLoopError(a,b,d));
  assert.equal(videoLoopError(5.5,17.5,20),'');
  const draft = { title:'Video',label:'NEW VIDEO',status:'Draft',videoUrl:'https://youtu.be/upC0R-u8XhQ',teaserUrl:'/api/video-media/fixture.mp4',teaserStartSeconds:'00:05',teaserEndSeconds:'00:20' };
  assert.ok(validateDraft(moduleConfigs.video.fields,draft,'video',15).teaserEndSeconds);
  assert.deepEqual(validateDraft(moduleConfigs.video.fields,draft,'video',30),{});
  assert.ok(validateDraft(moduleConfigs.video.fields,{...draft,teaserUrl:''},'video').teaserUrl);
});
test('video upload rejects unsupported type, empty and oversized files', () => {
  for (const file of [{name:'x.mp4',type:'text/html',size:10},{name:'x.mov',type:'video/mp4',size:10},{name:'x.mp4',type:'video/mp4',size:0},{name:'x.mp4',type:'video/mp4',size:52428801}]) assert.throws(()=>validateVideoFile(file));
  assert.doesNotThrow(()=>validateVideoFile({name:'x.mp4',type:'video/mp4',size:52428800}));
});
