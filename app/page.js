'use client'
import { useRef, useState } from 'react'

function guessImg(api_id) {
  if (!api_id) return null
  const parts = String(api_id).split('-')
  if (parts.length !== 2) return null
  return `https://images.pokemontcg.io/${parts[0]}/${parts[1]}.png`
}

export default function Page() {
  const [q, setQ] = useState('charizard')
  const [imgUrl, setImgUrl] = useState('')
  const [fileB64, setFileB64] = useState('')
  const [mode, setMode] = useState('text')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [k, setK] = useState(12)
  const dropRef = useRef(null)

  function handleDrop(e) {
    e.preventDefault()
    e.stopPropagation()
    const file = e.dataTransfer.files?.[0]
    if (file) readFile(file)
  }
  function onFile(e) { const f = e.target.files?.[0]; if (f) readFile(f) }
  function readFile(file) {
    const reader = new FileReader()
    reader.onload = () => { setFileB64(String(reader.result)) }
    reader.readAsDataURL(file) // data:...;base64,....
  }

  async function go() {
    setLoading(true)
    try {
      let body = { k: Number(k) }
      let endpoint = '/api/search/text'
      if (mode === 'text') { body.query = q }
      if (mode === 'image') { endpoint = '/api/search/image'; body.image_url = imgUrl; if (fileB64) body.image = fileB64 }
      if (mode === 'hybrid') { endpoint = '/api/search/hybrid'; body.query = q; body.image_url = imgUrl; body.w_text=0.5; body.w_image=0.5; if (fileB64) body.image = fileB64 }
      const r = await fetch(endpoint, { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(body) })
      const j = await r.json()
      setData(j)
    } finally { setLoading(false) }
  }

  return (
    <div style={{maxWidth:900, margin:'40px auto', padding:'0 16px', fontFamily:'Inter, system-ui, sans-serif'}}>
      <h1 style={{fontSize:28, fontWeight:700, marginBottom:8}}>Pokémon Search</h1>
      <p style={{opacity:0.8, marginTop:0}}>Backed by Fly model-svc @ <code>{process.env.FLY_BASE}</code></p>

      <div style={{display:'flex', gap:12, alignItems:'center', flexWrap:'wrap', marginBottom:16}}>
        <select value={mode} onChange={e=>setMode(e.target.value)}>
          <option value="text">Text</option>
          <option value="image">Image</option>
          <option value="hybrid">Hybrid</option>
        </select>
        { (mode === 'text' || mode === 'hybrid') &&
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Query" style={{flex:'1 1 240px', padding:8}}/> }
        { (mode !== 'text') &&
          <input value={imgUrl} onChange={e=>setImgUrl(e.target.value)} placeholder="Image URL (optional if you upload)" style={{flex:'1 1 280px', padding:8}}/> }
        <input value={k} type="number" min="1" max="100" onChange={e=>setK(e.target.value)} style={{width:80, padding:8}}/>
        <button onClick={go} disabled={loading} style={{padding:'8px 12px'}}>{loading ? 'Searching…' : 'Search'}</button>
      </div>

      {(mode!=='text') &&
        <div>
          <div
            ref={dropRef}
            onDragOver={e=>{ e.preventDefault(); e.dataTransfer.dropEffect='copy' }}
            onDrop={handleDrop}
            style={{border:'2px dashed #999', borderRadius:12, padding:24, textAlign:'center', marginBottom:12}}
          >
            <p style={{margin:0}}>Drag an image here (or click) to upload</p>
            <input type="file" accept="image/*" onChange={onFile}/>
          </div>
          {fileB64 && <img src={fileB64} alt="uploaded" style={{maxWidth:'100%', borderRadius:12, marginBottom:12}}/>}
        </div>
      }

      {data && (
        <div>
          <h3 style={{marginTop:24}}>Results ({data.count ?? data.results?.length ?? 0})</h3>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(140px, 1fr))', gap:12}}>
            {(data.results||[]).map((r, i)=>{
              const thumb = guessImg(r.api_id)
              const meta = r.text || r.artist ? `${r.text||''}${r.artist? ' – '+r.artist:''}` : r.api_id
              const metric = r.score ?? r.dist ?? r.d_image ?? r.d_text
              return (
                <div key={i} style={{border:'1px solid #e5e5e5', borderRadius:12, padding:8}}>
                  {thumb && <img src={thumb} alt={r.api_id} style={{width:'100%', borderRadius:8, marginBottom:6}}/>}
                  <div style={{fontWeight:600, fontSize:13, marginBottom:4}}>{r.api_id}</div>
                  <div style={{fontSize:12, opacity:0.8, marginBottom:4, height:32, overflow:'hidden'}} title={meta}>{meta}</div>
                  {metric !== undefined && <div style={{fontSize:12, opacity:0.65}}>score/dist: {metric}</div>}
                </div>
              )
            })}
          </div>

          <details style={{marginTop:24}}>
            <summary>Raw</summary>
            <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(data, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  )
}
