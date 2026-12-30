import { useState } from 'react'

const projects = [
  {title:'Rooftop deck',category:'Outdoor decking',image:'/hero.jpg',album:'roof top deck',description:'A rooftop deck installation.'},
  {title:'Bedroom hardwood',category:'Hardwood',image:'/bedroom hardwood/621140552_17924151783069573_2879626915241593870_n.webp',album:'bedroom hardwood',description:'Classic hardwood refinishing.'},
  {title:'Hardwood stairs',category:'Hardwood',image:'/hardwood stairs/1433394e-6392-441d-817b-ff380bfe4fc2.jpg',album:'hardwood stairs',description:'A beautifully finished staircase.'},
  {title:'Decks',category:'Outdoor decking',image:'/decks/2b33f250-ab54-4a82-97bd-772b583cd3a8.jpg',album:'decks',description:'Explore our decking work.'},
  {title:'Luxury vinyl',category:'Vinyl',image:'/Vinyl/4080e37c-9b1e-4778-8d74-ddfe6adb41e8.jpg',album:'Vinyl',description:'Explore our vinyl flooring projects.'}
] as const

export default function ProjectShowcase() {
  const [selected,setSelected]=useState(0)
  const active=projects[selected]
  return <section className="project-studio section-padding" id="portfolio">
    <div className="container">
      <div className="studio-heading"><div><span className="eyebrow">03 / Portfolio</span><h2 className="section-title">Explore our craft.</h2><p>Real work. Real spaces. Discover the detail in each project.</p></div><a className="btn btn-secondary" href="#portfolio">View full portfolio ↗</a></div>
      <div className="studio-grid">
        <a className="studio-image" href={'#portfolio/'+encodeURIComponent(active.album)} aria-label={'Open '+active.title+' album'}>
          <img key={active.image} src={active.image} alt={active.title+' flooring project'} loading="lazy" />
          <span className="studio-photo-label">Project {String(selected+1).padStart(2,'0')} / 05</span>
          <span className="studio-open">View project ↗</span>
        </a>
        <div className="studio-side">
          <div className="studio-details" aria-live="polite"><span className="eyebrow">{active.category}</span><h3>{active.title}</h3><p>{active.description}</p></div>
          <div className="studio-select" aria-label="Featured projects">
            {projects.map((project,index)=><button key={project.album} type="button" className={'studio-choice'+(selected===index?' selected':'')} aria-pressed={selected===index} onClick={()=>setSelected(index)}>
              <img alt="" src={project.image} loading="lazy"/><span>{project.title}<small>{project.category}</small></span><span aria-hidden="true">↗</span>
            </button>)}
          </div>
        </div>
      </div>
    </div>
  </section>
}
