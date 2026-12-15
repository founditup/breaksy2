import test from 'node:test';
import assert from 'node:assert/strict';
import {programmaticPosts,keywordTargets,canPublish,articleMarkdown} from '../src/content/programmatic.mjs';
test('400 distinct drafts target 100 keyword clusters',()=>{
  assert.equal(programmaticPosts.length,400); assert.equal(keywordTargets.length,100);
  assert.equal(new Set(programmaticPosts.map(p=>p.slug)).size,400);
  assert.equal(new Set(programmaticPosts.map(p=>p.title)).size,400);
  assert.equal(new Set(programmaticPosts.map(p=>articleMarkdown(p))).size,400);
  for(const p of programmaticPosts) {
    assert.match(p.slug,/^[a-z0-9-]+$/); assert.ok(p.wordCount >= 300);
    assert.equal(p.status,'draft'); assert.equal(canPublish(p),false);
    assert.ok(p.sources.every(s=>new URL(s.url).protocol==='https:'));
    assert.ok(p.relatedSlugs.every(slug=>programmaticPosts.some(other=>other.slug===slug)));
    if(p.topic==='reduce-alcohol') assert.match(articleMarkdown(p),/withdrawal can be dangerous/);
  }
});
test('no accidental publishing without reviewer and every quality gate',()=>{
  const reviewed={...programmaticPosts[0],status:'published',reviewedBy:'Named reviewer',reviewedAt:'2026-12-05',quality:{original_value:true,expert_review:true,sources_verified:true,medical_safety:true}};
  assert.equal(canPublish(reviewed),true);
  for(const key of Object.keys(reviewed.quality)) assert.equal(canPublish({...reviewed,quality:{...reviewed.quality,[key]:false}}),false);
  assert.equal(canPublish({...reviewed,reviewedBy:''}),false);
  assert.equal(canPublish({...reviewed,reviewedAt:'2099-01-01'}),false);
});
