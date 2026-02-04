import { useNavigate } from 'react-router-dom'
import { RocketLaunchIcon } from '@heroicons/react/24/outline'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import '../index.css'

function Home() {
  const navigate = useNavigate()

  const handleStartClick = () => {
    navigate('/scan')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #dc2626 0%, #ea580c 50%, #f97316 100%)' }}>
      <Navbar />

      {/* Hero Section */}
      <div style={{ 
        maxWidth: '1280px', 
        margin: '0 auto', 
        padding: '0 1.5rem',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', position: 'relative' }}>
          {/* Background HALO text */}
          <div style={{
            position: 'absolute',
            top: '-1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 'clamp(5rem, 15vw, 10rem)',
            fontWeight: '900',
            color: 'rgba(255, 255, 255, 0.12)',
            zIndex: 0,
            userSelect: 'none',
            pointerEvents: 'none',
            letterSpacing: '0.1em',
            whiteSpace: 'nowrap'
          }}>
            HALO
          </div>

          {/* Content Layer */}
          <div style={{ position: 'relative', zIndex: 1 }}>
            {/* Bouncing dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem', marginTop: '3rem' }}>
              <span className="bounce-dot" style={{
                width: '12px',
                height: '12px',
                background: 'white',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'bounce 1s infinite',
                animationDelay: '0s'
              }}></span>
              <span className="bounce-dot" style={{
                width: '12px',
                height: '12px',
                background: 'white',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'bounce 1s infinite',
                animationDelay: '0.15s'
              }}></span>
              <span className="bounce-dot" style={{
                width: '12px',
                height: '12px',
                background: 'white',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'bounce 1s infinite',
                animationDelay: '0.3s'
              }}></span>
            </div>

            {/* Subtitle */}
            <h1 style={{
              fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
              color: 'white',
              fontWeight: '600',
              marginBottom: '0.5rem',
              textShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
            }}>
              Selamat Datang di FakturAI
            </h1>
            <p style={{
              fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
              color: 'rgba(255, 255, 255, 0.85)',
              maxWidth: '42rem',
              margin: '0 auto 2rem',
              lineHeight: '1.7'
            }}>
              FakturAI memudahkan Anda memindai PDF dan gambar untuk mengekstrak informasi penting secara otomatis, cepat, dan praktis.
            </p>

            {/* CTA Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginBottom: '2rem' }}>
              <button 
                onClick={handleStartClick}
                style={{
                  background: 'white',
                  color: '#dc2626',
                  padding: '1rem 2rem',
                  borderRadius: '9999px',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                  transition: 'transform 0.3s, background 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)'
                }}
              >
                <RocketLaunchIcon style={{ width: '24px', height: '24px' }} />
                Mulai
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default Home