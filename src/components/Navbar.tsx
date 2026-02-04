import { useNavigate } from 'react-router-dom'
import { HomeIcon } from '@heroicons/react/24/outline'
import logoFaktur from '../assets/img/logofaktur.png'

interface NavbarProps {
  showHomeButton?: boolean
}

function Navbar({ showHomeButton = false }: NavbarProps) {
  const navigate = useNavigate()

  return (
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
            <img src={logoFaktur} alt="FakturAI Logo" style={{ width: '60px', height: '60px', objectFit: 'contain' }} />
            <span style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold', marginLeft: '-4px' }}>FakturAI</span>
          </div>
          {showHomeButton && (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => navigate('/')} style={{ background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.3)', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HomeIcon style={{ width: '20px', height: '20px' }} /> Home
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
