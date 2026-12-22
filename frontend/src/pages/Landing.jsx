// Landing.jsx = logged-out home (feature na)
// design ta code diye banano. chobi nai.
// floating card er naam/count placeholder, live data na.

import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import './Landing.css'

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export default function Landing() {
  useEffect(() => {
    // purono glow/steam ei page e bondho, mockup er nijer background thake
    document.body.classList.add('landing-open')
    return () => document.body.classList.remove('landing-open')
  }, [])

  return (
    <main className="home">
      <header className="home-top">
        <Link className="home-brand" to="/" aria-label="devBook home">
          <BrandLogo className="home-logo" tone="light" />
        </Link>
        <div className="home-auth">
          <Link className="home-btn home-btn-primary" to="/signup">
            Create account <Arrow />
          </Link>
          <Link className="home-btn home-btn-outline" to="/login">Log in</Link>
        </div>
      </header>

      <section className="home-hero">
        <div className="home-copy">
          <div className="home-eyebrow"><span className="home-dot" /> CSE370 · A home for builders</div>
          <h1>Show your work.<br />Find people who <em>match it.</em></h1>
          <p>Your projects deserve more than a scattered link. Share what you build, tell the story behind it, and meet developers whose skills move your next idea forward.</p>
          <div className="home-actions">
            <Link className="home-btn home-btn-primary" to="/signup">
              Create your account <Arrow />
            </Link>
            <Link className="home-btn home-btn-outline" to="/login">I have an account</Link>
          </div>
          <div className="home-proof">
            <div className="home-avatars" aria-hidden="true">
              <span>AR</span><span>RI</span><span>NC</span><span>ES</span>
            </div>
            <span>A shared space for curious minds and serious builders.</span>
          </div>
        </div>

        <div className="home-visual" aria-label="Illustration of the devBook workspace">
          <div className="home-glow" />
          <div className="home-scene-label">A little space to build something bigger</div>
          <div className="home-orbit home-orbit-one" />
          <div className="home-orbit home-orbit-two" />
          <i className="home-spark home-spark-1" />
          <i className="home-spark home-spark-2" />
          <i className="home-spark home-spark-3" />

          <article className="home-card home-card-project">
            <div className="home-kicker">Recently shared</div>
            <h3>Build in progress</h3>
            <div className="home-preview" />
            <div className="home-meta"><span>♡ &nbsp;128</span><span>↗ &nbsp;View project</span></div>
          </article>

          <article className="home-card home-card-match">
            <div className="home-kicker">Your next teammate</div>
            <h3>Skills that click.</h3>
            <div className="home-skills"><span>Python</span><span>SQL</span><span>React</span><span>MySQL</span></div>
            <div className="home-match-foot"><span>4 skills match</span><b>Explore →</b></div>
          </article>

          <article className="home-card home-card-activity">
            <div className="home-activity-top">
              <span className="home-activity-icon">↗</span>
              <span><b>Build story</b><small>Rafiul · 2 hours ago</small></span>
            </div>
            <p>“Shipped the first version. Here's what I learned along the way…”</p>
            <div className="home-activity-foot"><span>♡ 42</span><span>◯ 08 comments</span></div>
          </article>

          <article className="home-card home-card-leader">
            <h3>This week’s makers</h3>
            <div className="home-rank"><span>01</span><i>AR</i><span>Ayesha</span><strong>2.4k</strong></div>
            <div className="home-rank"><span>02</span><i>RI</i><span>Rafiul</span><strong>1.9k</strong></div>
            <div className="home-rank"><span>03</span><i>NC</i><span>Nabila</span><strong>1.6k</strong></div>
          </article>

          <div className="home-plant"><i className="home-leaf home-leaf-1" /><i className="home-leaf home-leaf-2" /><i className="home-leaf home-leaf-3" /><div className="home-pot" /></div>
          <div className="home-books"><span /><span /><span /></div>
          <div className="home-laptop-base" />
          <div className="home-laptop">
            <div className="home-screen">
              <div className="home-screen-top"><i /><i /><i /><span>DEVBOOK / WORKSPACE</span></div>
              <div className="home-screen-logo"><BrandLogo className="home-screen-logo-img" tone="dark" /></div>
              <div className="home-screen-lines"><span /><span /><span /></div>
            </div>
          </div>
          <div className="home-mug" />
          <div className="home-vapor" />
          <div className="home-desk" />
          <div className="home-desk-top" />
          <div className="home-scene-note">Make things. Find your people.</div>
        </div>
      </section>

      <section className="home-features" aria-label="What you can do on devBook">
        <article>
          <span className="home-feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" /><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h6" /></svg>
          </span>
          <div><h3>Show what you build</h3><p>Projects, tools, demos and source links.</p></div>
        </article>
        <span className="home-flow" aria-hidden="true"><i /><i /><i /></span>
        <article>
          <span className="home-feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3" /><path d="M3.5 20v-1.5A4.5 4.5 0 0 1 8 14h2a4.5 4.5 0 0 1 4.5 4.5V20zM16 5.5a3 3 0 0 1 0 5.8M17 14h.5a4 4 0 0 1 4 4v2" /></svg>
          </span>
          <div><h3>Find your people</h3><p>Match skills with the right collaborators.</p></div>
        </article>
        <span className="home-flow" aria-hidden="true"><i /><i /><i /></span>
        <article>
          <span className="home-feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2" /><path d="m3 6 5-3 5 4 7-5" /></svg>
          </span>
          <div><h3>Grow as you contribute</h3><p>Earn points, unlock badges and rise up.</p></div>
        </article>
        <span className="home-flow" aria-hidden="true"><i /><i /><i /></span>
        <article>
          <span className="home-feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4M12 13v5M8 21h8M9 18h6" /></svg>
          </span>
          <div><h3>Build together</h3><p>Share a plan and match hackathon skills.</p></div>
        </article>
      </section>

      <footer className="home-foot">
        <div className="home-foot-brand">
          <BrandLogo className="home-foot-logo" tone="light" />
          <strong>Good work grows when it’s shared.</strong>
        </div>
        <div><span>Portfolio</span><span>Community</span><span>Collaboration</span><span>devBook · CSE370</span></div>
      </footer>
    </main>
  )
}
