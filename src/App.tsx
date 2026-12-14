import { FiArrowDown } from 'react-icons/fi'
import ContactSection from './components/ContactSection'
import ExtrasSection from './components/ExtrasSection'
import Footer from './components/Footer'
import Hero from './components/Hero'
import ProjectsSection from './components/ProjectsSection'
import Skyline from './components/Skyline'
import SocialGrid from './components/SocialGrid'
import CornerTagAudio from './components/CornerTagAudio'
import SpotifyStatusPill from './components/SpotifyStatusPill'
import { profile } from './data/profile'

function App() {
  return (
    <div className="app-shell" id="top">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Skyline />
      <SpotifyStatusPill className="spotify-status-pill--fixed-corner" />
      <main className="site-main">
        <div className="profile">
          <header className="site-header">
            <Hero profile={profile} />
          </header>
          <section className="links" id="main-content" aria-labelledby="links-heading">
            <h2 id="links-heading" className="visually-hidden">Links</h2>
            <SocialGrid links={profile.links} />
            <ExtrasSection items={profile.extras} />
          </section>
          <div className="profile-actions">
            <ContactSection email={profile.email} />
            <a className="projects-link" href="#projects">
              Projects <FiArrowDown aria-hidden="true" />
            </a>
          </div>
        </div>
        <ProjectsSection />
      </main>

      <Footer displayName={profile.displayName} />
      <CornerTagAudio />
    </div>
  )
}

export default App
