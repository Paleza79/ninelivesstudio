import { useEffect, useRef, useState } from 'react';
import './InstagramCarousel.css';

const profile = 'https://www.instagram.com/ninelivesstudio.au/';

export default function InstagramCarousel() {
  const [posts, setPosts] = useState([]);
  const track = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/instagram', { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => setPosts(Array.isArray(data.posts) ? data.posts : []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const move = direction => {
    const element = track.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * 0.85,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <section className="instagram-section" aria-labelledby="instagram-heading">
      <div className="instagram-inner">
        <div className="instagram-header">
          <div><p className="instagram-eyebrow">From our Instagram</p>
            <h2 id="instagram-heading">Life at Ninelives Studio.</h2>
            <p>Fresh inspiration, studio moments and behind the scenes.</p>
          </div>
          <a href={profile} target="_blank" rel="noopener noreferrer">@ninelivesstudio.au ↗</a>
        </div>
        {posts.length > 0 ? <>
          <div className="instagram-track" ref={track} tabIndex={0} role="region" aria-label="Latest Instagram posts" aria-roledescription="carousel">
            {posts.map(post => <a className="instagram-card" key={post.id} href={post.permalink} target="_blank" rel="noopener noreferrer">
              <img src={post.image} alt={post.caption || 'A moment at Ninelives Studio'} loading="lazy" width="480" height="600"
                onError={event => { event.currentTarget.hidden = true; }} />
              <span>View on Instagram ↗</span>
            </a>)}
          </div>
          <div className="instagram-controls">
            <button type="button" onClick={() => move(-1)} aria-label="Previous Instagram posts">←</button>
            <button type="button" onClick={() => move(1)} aria-label="Next Instagram posts">→</button>
          </div>
        </> : <a className="instagram-fallback" href={profile} target="_blank" rel="noopener noreferrer">Explore our latest photos on Instagram ↗</a>}
      </div>
    </section>
  );
}
