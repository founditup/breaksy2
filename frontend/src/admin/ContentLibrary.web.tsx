import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { articleMarkdown, keywordTargets, programmaticPosts, topics } from '@/src/content/programmatic.mjs';
import { supabase } from '@/src/lib/supabase';

function download(name:string, text:string, type='text/plain') {
  const url=URL.createObjectURL(new Blob([text],{type}));
  const a=document.createElement('a'); a.href=url; a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function ContentLibrary({onImported}:{onImported:()=>void}) {
  const [query,setQuery]=useState(''); const [topic,setTopic]=useState('');
  const [page,setPage]=useState(0); const [selected,setSelected]=useState<string|null>(null);
  const [busy,setBusy]=useState(false); const [message,setMessage]=useState('');
  const filtered=useMemo(()=>programmaticPosts.filter(p=>(!topic || p.topic===topic) && `${p.title} ${p.keyword}`.toLowerCase().includes(query.toLowerCase())),[query,topic]);
  const post=programmaticPosts.find(p=>p.slug===selected);
  const totalPages=Math.max(1,Math.ceil(filtered.length/20));
  const importBatch=async()=>{
    if(busy) return; setBusy(true); setMessage(''); let imported=0;
    try {
      for(let i=0;i<filtered.length;i+=50) {
        const {data,error}=await supabase.rpc('qb_admin_import_content',{p_documents:filtered.slice(i,i+50)});
        if(error) throw new Error(error.code==='PGRST202' ? 'The editorial import migration must be deployed to this Supabase project first.' : 'Import failed. Check admin access and the connected project, then retry. Existing records are preserved.');
        imported+=Number(data?.imported || 0);
        setMessage(`Imported ${imported} drafts...`);
      }
      setMessage(`${imported} drafts imported. Reviewed or published records were not overwritten.`); onImported();
    } catch(error) {setMessage(`${imported ? `${imported} imported before the error. ` : ''}${(error as Error).message}`);}
    finally {setBusy(false);}
  };
  const csv=()=>download('breaksy-keywords.csv',[
    'keyword,topic,context,intent,search_volume',...keywordTargets.map(k=>[k.keyword,k.topic,k.context,k.intent,''].map(v=>`"${v.replaceAll('"','""')}"`).join(',')),
  ].join('\n'),'text/csv');
  return <section className="ad-library" aria-label="Programmatic content library">
    <header><div><h3>Programmatic editorial library</h3><p>400 unpublished drafts / 100 keyword targets / 5 topic clusters</p></div>
      <div className="ad-library-actions">
        <button type="button" onClick={csv} title="Download 100 keyword targets"><Ionicons name="download-outline" size={16}/> Keywords CSV</button>
        <button type="button" onClick={()=>download('breaksy-articles.json',JSON.stringify(filtered,null,2),'application/json')} title="Download filtered drafts"><Ionicons name="download-outline" size={16}/> Drafts JSON</button>
        <button type="button" disabled={busy || !filtered.length} onClick={()=>void importBatch()}><Ionicons name="cloud-upload-outline" size={16}/> {busy?'Importing...':`Import ${filtered.length} drafts`}</button>
      </div>
    </header>
    <div className="ad-library-filters">
      <input aria-label="Search content drafts" placeholder="Search titles or keywords" value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/>
      <select aria-label="Filter content topic" value={topic} onChange={e=>{setTopic(e.target.value);setPage(0);}}><option value="">All topics</option>{topics.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
      <span role="status">{filtered.length} drafts</span>
    </div>
    {message && <p role="status">{message}</p>}
    <div className="ad-library-table"><table style={{minWidth:740}}><thead><tr><th>Article</th><th>Primary keyword</th><th>Format</th><th>Status</th><th>Words</th></tr></thead><tbody>
      {filtered.slice(page*20,(page+1)*20).map(p=><tr key={p.slug}><td><button type="button" onClick={()=>setSelected(p.slug)}>{p.title}</button></td><td>{p.keyword}</td><td>{p.format.replaceAll('-',' ')}</td><td>Draft</td><td>{p.wordCount}</td></tr>)}
      {!filtered.length && <tr><td colSpan={5}>No matching drafts.</td></tr>}
    </tbody></table></div>
    <div role="navigation" className="ad-library-pagination" aria-label="Content pagination"><button type="button" title="Previous page" aria-label="Previous content page" disabled={!page} onClick={()=>setPage(p=>p-1)}><Ionicons name="chevron-back" size={18}/></button><span>{page+1} / {totalPages}</span><button type="button" title="Next page" aria-label="Next content page" disabled={page+1>=totalPages} onClick={()=>setPage(p=>p+1)}><Ionicons name="chevron-forward" size={18}/></button></div>
    {post && <div className="ad-preview-overlay"><section role="dialog" aria-modal="true" aria-labelledby="draft-title" className="ad-preview" onKeyDown={e=>{
      if(e.key==='Escape') setSelected(null);
      if(e.key==='Tab') {
        const controls=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea,[tabindex="0"]'));
        const first=controls[0],last=controls.at(-1);
        if(e.shiftKey && document.activeElement===first) {e.preventDefault();last?.focus();}
        if(!e.shiftKey && document.activeElement===last) {e.preventDefault();first?.focus();}
      }
    }}>
      <button type="button" autoFocus aria-label="Close draft preview" onClick={()=>setSelected(null)} onKeyDown={e=>{if(e.key==='Escape')setSelected(null);}}><Ionicons name="close" size={22}/></button>
      <h2 id="draft-title">{post.title}</h2><p>{post.disclosure}</p><p><b>Primary keyword:</b> {post.keyword}</p><h3>Quick answer</h3><p>{post.answer}</p>
      {post.sections.map(s=><section key={s.heading}><h3>{s.heading}</h3><p>{s.body}</p></section>)}
      <h3>Further reading</h3>{post.sources.map(s=><p key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.url}</a></p>)}
      <button type="button" onClick={()=>download(`${post.slug}.md`,articleMarkdown(post))}><Ionicons name="download-outline" size={16}/> Download article</button>
    </section></div>}
    <style>{`.ad-library{background:white;border:1px solid #dfe6e2;border-radius:8px;padding:20px;margin-top:18px}.ad-library header{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}.ad-library h3{margin:0;font-size:16px}.ad-library p{font-size:13px;color:#60716a;line-height:1.65}.ad-library-actions,.ad-library-filters,.ad-library-pagination{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.ad-library button{cursor:pointer;background:#fff;border:1px solid #d5dfda;border-radius:6px;padding:10px;color:#176a57;display:inline-flex;align-items:center;gap:6px}.ad-library button:disabled{opacity:.5;cursor:default}.ad-library-filters{margin:20px 0}.ad-library-filters input,.ad-library-filters select{min-height:42px;border:1px solid #d5dfda;border-radius:6px;padding:10px;min-width:0;max-width:100%}.ad-library-filters input{flex:1;min-width:180px}.ad-library-table{overflow:auto}.ad-library table{width:100%;border-collapse:collapse;font-size:12px}.ad-library th,.ad-library td{text-align:left;padding:12px 8px;border-bottom:1px solid #e6ece8}.ad-library td:first-child{min-width:220px}.ad-library td button{text-align:left;border:0;padding:0;line-height:1.6}.ad-library-pagination{justify-content:flex-end;margin-top:16px}.ad-preview-overlay{position:fixed;inset:0;background:#101b1680;z-index:20;display:flex;justify-content:center;align-items:center;padding:20px}.ad-preview{background:#fff;width:100%;max-width:760px;max-height:90vh;overflow:auto;padding:28px;border-radius:8px}.ad-preview>button:first-child{float:right}.ad-preview h2{font-size:24px;line-height:1.4}.ad-preview h3{margin-top:24px}.ad-preview a{overflow-wrap:anywhere}@media(max-width:600px){.ad-library{padding:14px}.ad-preview{padding:18px}.ad-library-actions button{font-size:12px}}`}</style>
  </section>;
}
