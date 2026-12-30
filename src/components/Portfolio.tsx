import { useEffect, useMemo, useRef, useState } from 'react'
import { resolveApiPath } from '../lib/api'

type Manifest = {albums: Record<string,string[]>}
type GalleryProject = {id:string;title:string;type?:string;description?:string;location?:string;albumName?:string;imageCount?:number;images?:string[];coverImage?:string;image?:string}
type Photo = {src:string;label:string;video:boolean}

const videoFile=(s:string)=>/\.(mp4|webm|ogg)(?:\?|$)/i.test(s)
const titleCase=(s:string)=>s.split(' ').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ')
function asset(s?:string) {
  if(!s)return '/hero.jpg'
  if(/^https?:\/\//i.test(s))return s
  return '/'+encodeURI(s.replace(/^\.?\//,''))
}
function category(name:string) {
  if(/vinyl/i.test(name))return 'Vinyl'
  if(/deck/i.test(name))return 'Deck'
  if(/hardwood|stair/i.test(name))return 'Hardwood'
  return 'Project'
}
function parseManifest(raw:unknown):Manifest {
  if(!raw || typeof raw!=='object' || !('albums' in raw) || !raw.albums || typeof raw.albums!=='object')return {albums:{}}
  const albums=Object.fromEntries(Object.entries(raw.albums).filter(([,v])=>Array.isArray(v)).map(([k,v])=>[k,(v as unknown[]).filter((p):p is string=>typeof p==='string')]))
  return {albums}
}
function fromManifest(manifest:Manifest):GalleryProject[] {
  return Object.entries(manifest.albums).map(([albumName,images])=>({id:albumName.toLowerCase().replace(/[^a-z0-9]+/g,'-'),title:titleCase(albumName),type:category(albumName),albumName,images,imageCount:images.length,coverImage:images.find(x=>!videoFile(x))}))
}
function parseProjects(raw:unknown):GalleryProject[] {
  if(!Array.isArray(raw))return []
  return raw.filter((p):p is GalleryProject=>p && typeof p==='object' && typeof p.id==='string' && typeof p.title==='string').map(p=>({...p,images:Array.isArray(p.images)?p.images.filter(s=>typeof s==='string'):[]}))
}
function readRoute() {
  const raw=window.location.hash.replace(/^#portfolio\/?/,'')
  try{return decodeURIComponent(raw)}catch{return raw}
}
function ProjectViewer({photos,index,onClose,onChange}:{photos:Photo[];index:number;onClose:()=>void;onChange:(i:number)=>void}) {
  const dlg=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=dlg.current;el?.showModal();return()=>{if(el?.open)el.close()}},[])
  const photo=photos[index]
  const move=(delta:number)=>onChange((index+delta+photos.length)%photos.length)
  return <dialog ref={dlg} className="project-viewer" aria-label="Project image viewer" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===dlg.current)onClose()}} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'){e.preventDefault();move(1)}}}>
    <div className="viewer-top"><span aria-live="polite">{index+1} of {photos.length}</span><button autoFocus onClick={onClose} aria-label="Close image viewer">×</button></div>
    <div className="viewer-stage">
      <button type="button" aria-label="Previous item" onClick={()=>move(-1)}>‹</button>
      {photo.video?<video key={photo.src} controls preload="metadata" src={photo.src}/>:<img key={photo.src} src={photo.src} alt={photo.label}/>}
      <button type="button" aria-label="Next item" onClick={()=>move(1)}>›</button>
    </div>
    <p>{photo.label}</p>
  </dialog>
}

export default function Portfolio() {
 const [manifest,setManifest]=useState<Manifest>({albums:{}})
 const [projects,setProjects]=useState<GalleryProject[]>([])
 const [loading,setLoading]=useState(true)
 const [route,setRoute]=useState(readRoute)
 const [filter,setFilter]=useState('All')
 const [search,setSearch]=useState('')
 const [viewer,setViewer]=useState<number|null>(null)
 useEffect(()=>{
   const ctrl=new AbortController()
   Promise.allSettled([fetch('/portfolio-manifest.json',{signal:ctrl.signal}).then(r=>r.ok?r.json():{}),fetch(resolveApiPath('/api/projects'),{signal:ctrl.signal}).then(r=>r.ok?r.json():[])])
    .then(([m,p])=>{
      if(ctrl.signal.aborted)return
      const data=parseManifest(m.status==='fulfilled'?m.value:null)
      const api=parseProjects(p.status==='fulfilled'?p.value:null)
      setManifest(data);setProjects(api.length?api:fromManifest(data));setLoading(false)
    })
   return ()=>ctrl.abort()
 },[])
 useEffect(()=>{const onHash=()=>{setRoute(readRoute());setViewer(null)};window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[])
 const active=projects.find(p=>p.id===route||p.albumName===route)
 const files=active?.albumName ? manifest.albums[active.albumName]??active.images??[] : active?.images??manifest.albums[route]??[]
 const photos=files.map((file,i)=>({src:asset(file),label:(active?.title||titleCase(route))+' — '+(videoFile(file)?'Video':`Photo ${i+1}`),video:videoFile(file)}))
 const tags=useMemo(()=>['All',...Array.from(new Set(projects.map(p=>p.type||category(p.title))))],[projects])
 const filtered=projects.filter(p=>(filter==='All'||(p.type||category(p.title))===filter)&&(!search.trim()||[p.title,p.type,p.description,p.location].filter(Boolean).join(' ').toLowerCase().includes(search.trim().toLowerCase())))
 return <section className="portfolio-v2 container section-padding">
   <div className="portfolio-v2-head">
     <span className="eyebrow">The portfolio / Duffus Flooring</span>
     <h1>{route?(active?.title||titleCase(route)):'Craftsmanship, in every detail.'}</h1>
     <p>{route?'Explore the photographs and videos from this project.':'Explore our residential and commercial projects, from hardwood and stairs to decking and vinyl.'}</p>
     {route?<a href="#portfolio" className="btn btn-secondary">← All projects</a>:null}
   </div>
   {loading?<div role="status" className="portfolio-loading">Loading projects…</div>:route?<>
     {photos.length?<><div className="gallery-toolbar"><strong>{photos.length} items</strong><span>Select an image to explore</span></div><div className="folio-photo-grid">{photos.map((photo,i)=><button className="folio-photo" key={photo.src+'-'+i} type="button" onClick={()=>setViewer(i)} aria-label={'Open '+photo.label}>
     {photo.video?<span className="video-cover"><span>▶</span>Video</span>:<img src={photo.src} alt={photo.label} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith('/hero.jpg'))e.currentTarget.src='/hero.jpg'}}/>}<span className="folio-photo-open" aria-hidden="true">↗</span>
     </button>)}</div></>:<p className="portfolio-loading">No project images available. <a href="#portfolio">Browse all projects.</a></p>}
     {viewer!==null&&photos.length>0&&viewer<photos.length?<ProjectViewer photos={photos} index={viewer} onClose={()=>setViewer(null)} onChange={setViewer}/>:null}
     <div className="portfolio-end"><h2>Planning a similar project?</h2><a className="btn btn-primary" href="#contact">Request a quote ↗</a></div>
   </>:<>
     <div className="portfolio-filters"><div className="filter-buttons" aria-label="Filter by material">{tags.map(tag=><button aria-pressed={filter===tag} key={tag} onClick={()=>setFilter(tag)} className={filter===tag?'active':''}>{tag}</button>)}</div><label className="folio-search"><span>Search</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find a project"/></label></div>
     <p className="folio-count" aria-live="polite">{filtered.length} {filtered.length===1?'project':'projects'}</p>
     <div className="folio-card-grid">{filtered.map(p=>{
       const files=p.albumName?manifest.albums[p.albumName]??p.images??[]:p.images??[]
       const count=p.imageCount??files.length
       const cover=asset(p.coverImage||p.image||files.find(f=>!videoFile(f)))
       const inner=<><div className="folio-cover"><img src={cover} alt={p.title} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith('/hero.jpg'))e.currentTarget.src='/hero.jpg'}}/></div><div className="folio-meta"><div><span>{p.type||category(p.title)} {p.location?' / '+p.location:''}</span><h2>{p.title}</h2>{p.description&&!p.albumName?<p>{p.description}</p>:null}<small>{count} {count===1?'item':'items'}</small></div><span aria-hidden="true">↗</span></div></>
       return p.albumName||files.length?<a key={p.id} className="folio-card" href={'#portfolio/'+encodeURIComponent(p.albumName||p.id)} aria-label={'Open '+p.title+' with '+count+' items'}>{inner}</a>:<article key={p.id} className="folio-card">{inner}</article>
     })}</div>
     {!filtered.length?<div className="portfolio-loading"><p>No matching projects.</p><button className="btn btn-secondary" onClick={()=>{setFilter('All');setSearch('')}}>Clear filters</button></div>:null}
   </>}
 </section>
}
