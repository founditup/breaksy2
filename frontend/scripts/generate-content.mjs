import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {programmaticPosts,keywordTargets,articleMarkdown} from '../src/content/programmatic.mjs';

const output = new URL('../editorial-export/',import.meta.url);
await mkdir(new URL('articles/',output),{recursive:true});
for (const post of programmaticPosts) await writeFile(new URL(`articles/${post.slug}.md`,output),articleMarkdown(post));
await writeFile(new URL('articles.json',output),JSON.stringify(programmaticPosts,null,2));
const cell = value => `"${String(value ?? '').replaceAll('"','""')}"`;
await writeFile(new URL('keywords.csv',output),[
  ['keyword','topic','context','intent','search_volume'],...keywordTargets.map(k=>[k.keyword,k.topic,k.context,k.intent,k.volume]),
].map(row=>row.map(cell).join(',')).join('\n'));
await writeFile(new URL('README.md',output),'# Breaksy editorial library\n\n400 programmatic drafts across 100 keyword targets. These are unpublished drafts, not 400 indexed pages. Search volumes are unknown unless the separate keyword-research result supplies them. Review for originality, factual accuracy, overlap and medical safety before publishing. No ranking, GEO citation or LLM inclusion is guaranteed.\n\nDrafts and the CSV can be reviewed offline. Use Admin > Search & content to search, preview, export or import batches into the protected editorial queue.\n');
console.log(JSON.stringify({drafts:programmaticPosts.length,keywords:keywordTargets.length,output:fileURLToPath(output)}));
