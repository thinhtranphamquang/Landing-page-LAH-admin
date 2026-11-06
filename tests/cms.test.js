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
