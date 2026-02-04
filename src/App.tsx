import './App.css'

function App() {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #9333ea 0%, #ec4899 50%, #ef4444 100%)' }}>
      {/* Navbar */}
      <nav style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(12px)',
        position: 'fixed',
        width: '100%',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold' }}>FakturAI</span>
            </div>
          </div>
        </div>
      </nav>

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
              <button style={{
                background: 'white',
                color: '#9333ea',
                padding: '1rem 2rem',
                borderRadius: '9999px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                transition: 'transform 0.3s, background 0.3s'
              }}>
                🚀 Mulai
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        background: 'rgba(0, 0, 0, 0.3)',
        backdropFilter: 'blur(12px)',
        position: 'fixed',
        bottom: 0,
        width: '100%',
        zIndex: 10
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1rem 1.5rem' }}>
          <p style={{ textAlign: 'center', color: 'rgba(255, 255, 255, 0.7)', fontWeight: '500' }}>
            © 2026 FakturAI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
