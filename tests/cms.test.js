import test from 'node:test';
import assert from 'node:assert/strict';
import { moduleConfigs } from '../src/data/adminData.js';
import { validateDraft } from '../src/utils/adminPresentation.js';
import { transformContentToBackend } from '../src/services/adminTransformers.js';
test('publication requires usable content; drafts remain editable',()=>{
  const draft={title:'Release',releaseType:'ALBUM',platform:'Spotify',date:'2026.11.06',status:'Draft'};
  assert.deepEqual(validateDraft(moduleConfigs.music.fields,draft,'music'),{});
  const errors=validateDraft(moduleConfigs.music.fields,{...draft,status:'Published'},'music');assert.ok(errors.imageUrl);assert.ok(errors.streamUrl);
  assert.ok(validateDraft(moduleConfigs.video.fields,{title:'Video',label:'NEW VIDEO',videoUrl:'https://youtube.com/',status:'Published'},'video').videoUrl);
});
test('CMS writes preserve supported fields without sending unrelated generic dates',()=>{
  const result=transformContentToBackend('news',{id:'article',title:'News',source:'Official',status:'Draft',date:'2026.11.06',summary:'Two\nparagraphs',imageUrl:'/api/media/test.png',unexpected:'ignore'});
  assert.equal(result.date,'2026-11-06');assert.equal(result.summary,'Two\nparagraphs');assert.equal(result.id,'article');assert.equal(result.imageUrl,'/api/media/test.png');assert.equal(result.publish_date,undefined);assert.equal(result.unexpected,undefined);
});

test('music destinations stay independent on save, including clearing the optional YouTube link',()=>{
  const input={title:'Music',platform:'Spotify',streamUrl:'https://open.spotify.com/track/123',youtubeUrl:'https://youtu.be/SCTmhN9FW-M',shopUrl:'/store',releaseType:'ALBUM',status:'Draft'};
  assert.deepEqual(validateDraft(moduleConfigs.music.fields,{...input,date:'2026.11.07'},'music'),{});
  const saved=transformContentToBackend('music',input);
  for(const key of ['streamUrl','youtubeUrl','shopUrl','platform']) assert.equal(saved[key],input[key]);
  assert.equal(transformContentToBackend('music',{...input,youtubeUrl:''}).youtubeUrl,'');
  assert.ok(validateDraft(moduleConfigs.music.fields,{...input,youtubeUrl:'https://example.com/watch?v=SCTmhN9FW-M'},'music').youtubeUrl);
});
test('video preview requires a direct file, while full video accepts specific YouTube links',()=>{
  const draft={title:'Video',label:'NEW VIDEO',videoUrl:'https://youtube.com/live/SCTmhN9FW-M',status:'Draft'};
  for (const teaserUrl of ['', '/videos/clip.mp4', 'https://example.com/clip.webm?token=fixture']) assert.deepEqual(validateDraft(moduleConfigs.video.fields,{...draft,teaserUrl},'video'),{});
  for (const teaserUrl of ['https://youtu.be/SCTmhN9FW-M','javascript:alert(1)','//example.com/clip.mp4']) assert.ok(validateDraft(moduleConfigs.video.fields,{...draft,teaserUrl},'video').teaserUrl);
});
