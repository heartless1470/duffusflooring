import { useEffect, useState } from 'react'
import { getErrorMessage, parseApiError, resolveApiPath } from '../lib/api'
import { readFileAsDataUrl } from '../lib/reviews'

export default function LeaveReview() {
  const [name, setName] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [fileError, setFileError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview) }
  }, [preview])

  function handleFileChange(file) {
    setFileError('')
    if (!file) { setImage(null); setPreview(null); return }
    const allowed = ['image/jpeg','image/png','image/webp']
    const maxBytes = 3 * 1024 * 1024
    if (!allowed.includes(file.type)) { setFileError('Only JPG, PNG or WEBP images are allowed.'); setImage(null); setPreview(null); return }
    if (file.size > maxBytes) { setFileError('Image too large — max 3MB.'); setImage(null); setPreview(null); return }
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name || !text) return alert('Please provide name and review text.')
    setSubmitting(true)
    try {
      const imageDataUrl = image ? await readFileAsDataUrl(image) : null
      const res = await fetch(resolveApiPath('/api/reviews'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name,
          rating,
          text,
          image: imageDataUrl
        })
      })
      if (!res.ok) {
        throw new Error(await parseApiError(res, 'Could not submit review'))
      }
      alert('Thanks — your review was submitted.')
      window.location.hash = 'home'
    } catch (err) {
      alert('Could not submit review — ' + getErrorMessage(err, 'check connection and try again'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="section-padding container" style={{ color: 'var(--ink)' }}>
      <h2 className="section-title">Leave a Review</h2>
      <p style={{ color: 'var(--muted)' }}>Share your experience — you can optionally add a photo of the finished floor.</p>

      <div style={{ maxWidth: 720 }}>
        <form className="review-form" onSubmit={handleSubmit}>
          <label style={{ display: 'block', marginTop: 10, color: 'var(--muted)' }}>Name</label>
          <input value={name} onChange={e => setName(e.target.value)} required style={{ width: '100%', padding: 8, borderRadius: 6, border: 'none', marginTop: 6 }} />

          <label style={{ display: 'block', marginTop: 10, color: 'var(--muted)' }}>Rating</label>
          <select value={rating} onChange={e => setRating(Number(e.target.value))} style={{ width: '100%', padding: 8, borderRadius: 6, border: 'none', marginTop: 6 }}>
            {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} star{n>1?'s':''}</option>)}
          </select>

          <label style={{ display: 'block', marginTop: 10, color: 'var(--muted)' }}>Review</label>
          <textarea value={text} onChange={e => setText(e.target.value)} required style={{ width: '100%', padding: 8, borderRadius: 6, border: 'none', marginTop: 6, minHeight: 140 }} />

          <label style={{ display: 'block', marginTop: 10, color: 'var(--muted)' }}>Optional Image</label>
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => handleFileChange(e.target.files?.[0] || null)} style={{ marginTop: 6 }} />
          {fileError && <div style={{color:'#ffb3b3', marginTop:6}}>{fileError}</div>}
          {preview && <div style={{marginTop:10}}><img src={preview} alt="preview" style={{maxWidth:'100%', borderRadius:6}} /></div>}

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 12 }}>{submitting? 'Submitting...' : 'Submit Review'}</button>
        </form>
      </div>
    </section>
  )
}
