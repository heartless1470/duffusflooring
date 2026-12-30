import { useEffect, useState } from 'react'
import { getAllReviews, resolveAssetUrl } from '../lib/reviews'

export default function Reviews() {
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    getAllReviews().then(setReviews).catch(() => setReviews([]))
  }, [])

  return (
    <section className="section-padding container" style={{ color: 'var(--ink)' }}>
      <h2 className="section-title">All Reviews</h2>
      <p style={{ color: 'var(--muted)' }}>Browse reviews from our customers. Click images to view larger.</p>

      <div style={{ display: 'grid', gap: 18, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginTop: 20 }}>
        {reviews.length === 0 && <p style={{ color: 'var(--muted)' }}>No reviews yet.</p>}
        {reviews.map(r => (
          <div key={r.id} style={{ background: 'var(--paper)', padding: 14, borderRadius: 10 }} data-aos="fade-up">
            <div>
              <strong style={{ color: 'var(--ink)' }}>{r.name}</strong>
              <div style={{ color: 'var(--copper)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
            </div>
            <p style={{ color: 'var(--muted)', marginTop: 8 }}>{r.text}</p>
            {r.image && (
              <div style={{ marginTop: 10 }}>
                <img
                  src={resolveAssetUrl(r.image)} alt="review"
                  style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 8, cursor: 'zoom-in' }}
                  onClick={() => window.dispatchEvent(new CustomEvent('open-lightbox', { detail: { src: resolveAssetUrl(r.image) } }))}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
