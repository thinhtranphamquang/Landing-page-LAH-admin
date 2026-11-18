import test from 'node:test';
import assert from 'node:assert/strict';
import { validateVideoFile } from '../src/utils/videoLoop.js';
import { transformContentToBackend } from '../src/services/adminTransformers.js';
import { validateDraft } from '../src/utils/adminPresentation.js';
import { moduleConfigs } from '../src/data/adminData.js';
test('video upload rejects unsupported type, empty and oversized files', () => {
  for (const file of [{name:'x.mp4',type:'text/html',size:10},{name:'x.mov',type:'video/mp4',size:10},{name:'x.mp4',type:'video/mp4',size:0},{name:'x.mp4',type:'video/mp4',size:52428801}]) assert.throws(()=>validateVideoFile(file));
  assert.doesNotThrow(()=>validateVideoFile({name:'x.mp4',type:'video/mp4',size:52428800}));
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
