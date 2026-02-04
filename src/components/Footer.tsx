function Footer() {
  return (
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
  )
}

export default Footer
