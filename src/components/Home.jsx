import { useEffect, useState } from 'react'
import { getAllReviews, resolveAssetUrl } from '../lib/reviews'
import ProjectShowcase from './ProjectShowcase'

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    let mounted = true
    getAllReviews().then(list => {
      if (!mounted) return
      const high = (list || []).filter(x => Number(x.rating) >= 4)
      setFeatured(high)
      setCurrent(0)
    }).catch(() => {})
    return () => { mounted = false }
  }, [])



  return (
    <>
      <section id="home" className="hero">
        <div className="hero-layout container">
          <div className="hero-content">
            <span className="eyebrow">Duffus Flooring • Residential &amp; commercial</span>
            <h1>Elevate your space.<br/><em>From the floor up.</em></h1>
            <p>Expert craftsmanship in Hardwood, Tile, and Luxury Vinyl. Transforming homes with timeless elegance and modern durability.</p>
            <div className="hero-buttons">
              <a href="#contact" className="btn btn-primary">Get a quote <span aria-hidden="true">↗</span></a>
              <a href="#portfolio" className="btn btn-outline">Explore our work</a>
            </div>
            <div className="hero-proof"><strong>25+</strong><span>Years of hands-on<br/>industry experience</span></div>
          </div>
          <figure className="hero-photo">
            <img src="/hero.jpg" alt="Completed rooftop deck by Duffus Flooring" fetchPriority="high"/>
            <figcaption><span>Selected work</span><strong>Rooftop Deck Installation</strong><a href="#portfolio/roof%20top%20deck" aria-label="View rooftop deck project">↗</a></figcaption>
          </figure>
        </div>
      </section>
      <div className="trust-strip"><div className="container"><span>Hardwood</span><span>Luxury vinyl</span><span>Tile &amp; stone</span><span>Residential &amp; commercial</span></div></div>

      <section id="services" className="services-preview section-padding">
        <div className="container">
          <div className="section-intro"><span className="eyebrow">01 / Services</span><h2 className="section-title">Our Expertise</h2><p>Flooring solutions for every space.</p></div>
          <div className="services-grid">
            <article className="service-card material-card" data-aos="fade-up" data-aos-delay="100">
              <img className="material-photo" src="/bedroom hardwood/621140552_17924151783069573_2879626915241593870_n.webp" alt="Hardwood flooring completed by Duffus Flooring" loading="lazy"/>
              <div className="icon-box">
                <svg className="material-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20 20 4M4 13l9-9M11 20l9-9M4 20h16V4H4z"/></svg>
              </div>
              <h3>Hardwood Flooring</h3>
              <p>Timeless elegance and durability. We specialize in installation, refinishing, and repairs of all hardwood types.</p><a href="#contact/Hardwood%20Installation" className="material-link">Enquire about hardwood ↗</a>
            </article>
            <article className="service-card material-card" data-aos="fade-up" data-aos-delay="200">
              <img className="material-photo" src="/Vinyl/4080e37c-9b1e-4778-8d74-ddfe6adb41e8.jpg" alt="Vinyl flooring in the Duffus Flooring portfolio" loading="lazy"/>
              <div className="icon-box">
                <svg className="material-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5"/></svg>
              </div>
              <h3>Luxury Vinyl</h3>
              <p>Modern, waterproof, and stylish. Perfect for high-traffic areas without compromising on aesthetics.</p><a href="#contact/Vinyl%20Flooring" className="material-link">Enquire about vinyl ↗</a>
            </article>
            <article className="service-card material-card" data-aos="fade-up" data-aos-delay="300">
              <div className="tile-pattern" aria-hidden="true"></div>
              <div className="icon-box">
                <svg className="material-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18"/><path d="M12 3v18M3 12h18"/></svg>
              </div>
              <h3>Tile &amp; Stone</h3>
              <p>Custom tile work for kitchens, bathrooms, and entryways. Precision installation for a flawless finish.</p><a href="#contact/Tile%20Installation" className="material-link">Enquire about tile ↗</a>
            </article>
          </div>
          <div className="text-center mt-5" data-aos="fade-up">
            <a href="#services" className="btn btn-secondary">View All Services</a>
          </div>
        </div>
      </section>

      <section id="about" className="about-preview section-padding">
        <div className="container">
          <div className="about-content" data-aos="fade-right">
            <span className="eyebrow">02 / Craftsmanship</span><h2 className="section-title text-left">Why Choose Us?</h2>
            <p>With years of experience and a passion for perfection, Duffus Flooring delivers superior quality and customer satisfaction. We treat every home as if it were our own, ensuring meticulous attention to detail from the first plank to the final polish.</p>
            <ul className="feature-list">
              <li><span className="feature-check" aria-hidden="true">✓</span> Licensed Professionals</li>
              <li><span className="feature-check" aria-hidden="true">✓</span> Premium Materials Only</li>
              <li><span className="feature-check" aria-hidden="true">✓</span> Satisfaction Guaranteed</li>
            </ul>
            <a href="#about" className="btn btn-primary mt-4">Learn More</a>
          </div>
          <div className="about-image" data-aos="fade-left">
            <div className="image-wrapper"><img loading="lazy" src="/hardwood stairs/1433394e-6392-441d-817b-ff380bfe4fc2.jpg" alt="Hardwood staircase finished by Duffus Flooring"/></div>
          </div>
        </div>
      </section>

      <ProjectShowcase />

      <section id="testimonials" className="section-padding">
        <div className="container">
          <div className="section-intro"><span className="eyebrow">04 / Testimonials</span><h2 className="section-title">What Our Clients Say</h2></div>

          <div
            style={{ position: 'relative', maxWidth: 900, margin: '0 auto', padding: 20 }}
            data-aos="fade-up"
          >
            {featured.length === 0 && <p style={{color:'var(--muted)'}}>No testimonials yet.</p>}

            {featured.length > 0 && (
              <div style={{ background: 'var(--paper)', padding: 24, borderRadius: 12 }}>
                {featured.map((r, idx) => (
                  <div key={r.id} style={{ display: idx === current ? 'block' : 'none' }}>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                      <div>
                        <strong style={{ color: 'var(--ink)', fontSize: '1.15rem' }}>{r.name}</strong>
                        <div style={{ color: 'var(--copper)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
                      </div>
                    </div>
                    <p style={{ color: 'var(--muted)', marginTop: 12 }}>{r.text}</p>
                    {r.image && (
                      <div style={{ marginTop: 12, textAlign: 'center' }}>
                        <img
                          src={resolveAssetUrl(r.image)}
                          alt="review"
                          style={{ width: '100%', maxWidth: 360, height: 220, objectFit: 'cover', borderRadius: 8, cursor: 'zoom-in' }}
                          onClick={() => window.dispatchEvent(new CustomEvent('open-lightbox', { detail: { src: resolveAssetUrl(r.image) } }))}
                        />
                      </div>
                    )}
                  </div>
                ))}

                {featured.length > 1 && (
                  <>
                    <button onClick={() => setCurrent(c => (c - 1 + featured.length) % featured.length)} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--ink)', fontSize: 24, cursor: 'pointer' }} aria-label="Previous">‹</button>
                    <button onClick={() => setCurrent(c => (c + 1) % featured.length)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--ink)', fontSize: 24, cursor: 'pointer' }} aria-label="Next">›</button>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
                      {featured.map((_, i) => (
                        <button key={i} onClick={() => setCurrent(i)} style={{ width: 10, height: 10, borderRadius: '50%', background: i === current ? 'var(--copper)' : 'var(--line)', border: 'none', cursor: 'pointer' }} aria-label={`Show testimonial ${i+1}`} />
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

          </div>

          <div className="text-center mt-4"><a href="#reviews" className="btn btn-secondary">Read reviews</a> <a href="#leave-review" className="btn btn-secondary">Leave a Review</a></div>
        </div>
      </section>
      <section className="final-cta"><div className="container"><div><span className="eyebrow">Start your project</span><h2>Ready to upgrade your floors?</h2><p>Contact Duffus Flooring to discuss your project.</p></div><a href="#contact" className="btn btn-primary">Request a quote ↗</a></div></section>
    </>
  )
}
