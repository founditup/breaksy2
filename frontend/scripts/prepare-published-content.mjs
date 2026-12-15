import {readFile,writeFile} from 'node:fs/promises';
import {programmaticPosts,canPublish} from '../src/content/programmatic.mjs';
const approvals=JSON.parse(await readFile(new URL('../editorial-approvals.json',import.meta.url),'utf8'));
if(!Array.isArray(approvals)) throw new Error('Editorial approvals must be an array of reviewed article documents.');
const slugs=new Set();
for(const post of approvals) {
  if(!programmaticPosts.some(d=>d.slug===post.slug) || slugs.has(post.slug) || !canPublish(post)) throw new Error('Unknown, duplicate or unreviewed article: '+post.slug);
  if(!Array.isArray(post.sections) || !post.sections.every(s=>typeof s.heading==='string' && typeof s.body==='string') || !Array.isArray(post.sources) || !post.sources.length || !post.sources.every(s=>new URL(s.url).protocol==='https:')) throw new Error('Missing article sections or valid sources.');
  slugs.add(post.slug);
}
await writeFile(new URL('../src/content/published-programmatic.json',import.meta.url),JSON.stringify(approvals,null,2)+'\n');
console.log(`Prepared ${approvals.length} reviewed public articles. Drafts remain excluded.`);
