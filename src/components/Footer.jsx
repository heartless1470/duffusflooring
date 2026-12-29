export default function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-content">
          <div className="footer-col" data-aos="fade-up" data-aos-delay="100">
            <h3>Duffus Flooring</h3>
            <p>Providing exceptional flooring solutions for residential and commercial spaces. Elevating standards, one floor at a time.</p>
          </div>
          <div className="footer-col" data-aos="fade-up" data-aos-delay="200">
            <h3>Quick Links</h3>
            <ul className="footer-links">
              <li><a href="#about">About Us</a></li>
              <li><a href="#services">Services</a></li>
              <li><a href="#portfolio">Portfolio</a></li>
              <li><a href="#contact">Contact</a></li>
              <li><a href="#leave-review">Leave a Review</a></li>
            </ul>
          </div>
          <div className="footer-col" data-aos="fade-up" data-aos-delay="300">
            <h3>Contact Info</h3>
            <div className="contact-details">
              <p><span className="footer-contact-label" aria-hidden="true">T</span> <span><a href="tel:+18763141008">+1 (876) 314-1008</a> / <a href="tel:+18763844916">+1 (876) 384-4916</a></span></p>
              <p><span className="footer-contact-label" aria-hidden="true">E</span> <span><a href="mailto:duffusflooring@gmail.com" style={{ color: '#fff', textDecoration: 'none' }}>duffusflooring@gmail.com</a></span></p>
              {/*
              <p><i className="fas fa-map-marker-alt"></i> Your City, State</p>
              */}
            </div>
            <div className="social-links">
              <a aria-label="Facebook" href="https://www.facebook.com/duffus.flooring1" target="_blank" rel="noopener noreferrer">Facebook ↗</a>
              <a aria-label="Instagram" href="https://www.instagram.com/duffusflooring/" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
              
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
