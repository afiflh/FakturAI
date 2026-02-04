import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowPathIcon,
  DocumentArrowUpIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ArrowDownTrayIcon,
  BuildingOfficeIcon,
  DocumentIcon,
  ShoppingCartIcon,
  CurrencyDollarIcon,
  UserIcon,
  XMarkIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import type { InvoiceData } from '../types/invoice.js'

function Scan() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' | 'warning' } | null>(null)

  // Auto-hide toast after 5 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  // N8N/Flowise webhook URL
  const WEBHOOK_URL = import.meta.env.VITE_WEBHOOK_URL

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        setSelectedFile(file)
        setError(null)
      } else {
        setError('File harus berupa PDF atau gambar (JPG, PNG)')
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        setSelectedFile(file)
        setError(null)
      } else {
        setError('File harus berupa PDF atau gambar (JPG, PNG)')
      }
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const processFile = async () => {
    if (!selectedFile) return

    setIsProcessing(true)
    setError(null)

    try {
      // Convert file to base64
      const base64 = await fileToBase64(selectedFile)

      // Kirim ke N8N/Flowise webhook
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: selectedFile.name,
          filetype: selectedFile.type,
          filesize: selectedFile.size,
          file: base64
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const json = await response.json()
      console.log('Raw response from webhook:', json)

      // Check for error response (e.g., "Gambar bukan faktur/invoice")
      if (json.success === false && json.error) {
        setToast({ message: json.error, type: 'error' })
        setIsProcessing(false)
        return
      }

      // Check for error without success flag
      if (json.error && json.valid === false) {
        setToast({ message: json.error, type: 'error' })
        setIsProcessing(false)
        return
      }

      const result = parseAIResponse(json)
      console.log('Parsed result:', result)

      setInvoiceData(result)
      setToast({ message: 'Faktur berhasil diekstrak!', type: 'success' })

    } catch (err: any) {
      console.error('Error processing file:', err)
      const errorMessage = err.message || 'Gagal memproses file'
      setToast({ message: errorMessage, type: 'error' })
    } finally {
      setIsProcessing(false)
    }
  }

  const parseAIResponse = (response: any): InvoiceData => {
    // 0. Handle if response is an array
    let actualData = response
    if (Array.isArray(response) && response.length > 0) {
      actualData = response[0]
    }

    // 1. Check for new N8N format with success flag and data object
    // Format: { success: true, data: { toko, pelanggan, transaksi, pembayaran, items } }
    if (actualData?.success && actualData?.data) {
      const d = actualData.data
      return {
        header: {
          nama_perusahaan: d.toko?.nama || '',
          alamat_supplier: d.toko?.alamat || '',
          no_hp_supplier: d.toko?.telepon || '',
          email_supplier: d.toko?.email || '',
          website_supplier: d.toko?.website || ''
        },
        pelanggan: {
          nama_pelanggan: d.pelanggan?.nama || '',
          no_hp_pelanggan: d.pelanggan?.telepon || '',
          alamat_pelanggan: d.pelanggan?.alamat || ''
        },
        transaksi: {
          no_faktur: d.transaksi?.no_faktur || '',
          tanggal_faktur: d.transaksi?.tanggal || ''
        },
        items: (d.items || []).map((item: any, index: number) => ({
          kode_barang: item.kode || `ITM${String(index + 1).padStart(3, '0')}`,
          nama_barang: item.nama || '',
          harga_satuan: item.harga_satuan || 0,
          jumlah: item.qty || 0,
          total_harga: item.total || 0
        })),
        pembayaran: {
          sub_total: d.pembayaran?.subtotal || 0,
          biaya_pengiriman: d.pembayaran?.biaya_pengiriman || 0,
          pajak: d.pembayaran?.pajak || 0,
          diskon: d.pembayaran?.diskon || 0,
          total: d.pembayaran?.total || 0
        }
      }
    }

    // 3. Check for standard object format (proper JSON from AI with header)
    // 2. Check for direct data format (toko, pelanggan, transaksi without wrapper)
    if (actualData?.toko && actualData?.transaksi && actualData?.items) {
      const d = actualData
      return {
        header: {
          nama_perusahaan: d.toko?.nama || '',
          alamat_supplier: d.toko?.alamat || '',
          no_hp_supplier: d.toko?.telepon || '',
          email_supplier: d.toko?.email || '',
          website_supplier: d.toko?.website || ''
        },
        pelanggan: {
          nama_pelanggan: d.pelanggan?.nama || '',
          no_hp_pelanggan: d.pelanggan?.telepon || '',
          alamat_pelanggan: d.pelanggan?.alamat || ''
        },
        transaksi: {
          no_faktur: d.transaksi?.no_faktur || '',
          tanggal_faktur: d.transaksi?.tanggal || ''
        },
        items: (d.items || []).map((item: any, index: number) => ({
          kode_barang: item.kode || `ITM${String(index + 1).padStart(3, '0')}`,
          nama_barang: item.nama || '',
          harga_satuan: item.harga_satuan || 0,
          jumlah: item.qty || 0,
          total_harga: item.total || 0
        })),
        pembayaran: {
          sub_total: d.pembayaran?.subtotal || 0,
          biaya_pengiriman: d.pembayaran?.biaya_pengiriman || 0,
          pajak: d.pembayaran?.pajak || 0,
          diskon: d.pembayaran?.diskon || 0,
          total: d.pembayaran?.total || 0
        }
      }
    }

    // 3. Check for standard object format (proper JSON from AI with header)
    if (actualData?.header && actualData?.transaksi && actualData?.items) {
      return actualData as InvoiceData
    }

    // 4. If no valid format found, throw error
    throw new Error('Format response tidak valid. Pastikan backend mengembalikan JSON dengan struktur yang benar.')
  }

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const downloadJSON = () => {
    if (!invoiceData) return
    const dataStr = JSON.stringify(invoiceData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `faktur_${invoiceData.transaksi?.no_faktur || 'extracted'}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const resetState = () => {
    setSelectedFile(null)
    setInvoiceData(null)
    setIsProcessing(false)
    setError(null)
    setToast(null)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #dc2626 0%, #ea580c 50%, #f97316 100%)' }}>
      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            animation: 'slideDown 0.3s ease-out'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '16px 24px',
              borderRadius: '12px',
              backgroundColor: toast.type === 'error' ? '#fef2f2' : toast.type === 'success' ? '#f0fdf4' : '#fffbeb',
              border: `1px solid ${toast.type === 'error' ? '#fecaca' : toast.type === 'success' ? '#bbf7d0' : '#fde68a'}`,
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
              minWidth: '300px',
              maxWidth: '500px'
            }}
          >
            {toast.type === 'error' ? (
              <ExclamationTriangleIcon style={{ width: '24px', height: '24px', color: '#dc2626', flexShrink: 0 }} />
            ) : toast.type === 'success' ? (
              <CheckCircleIcon style={{ width: '24px', height: '24px', color: '#16a34a', flexShrink: 0 }} />
            ) : (
              <ExclamationTriangleIcon style={{ width: '24px', height: '24px', color: '#d97706', flexShrink: 0 }} />
            )}
            <span
              style={{
                flex: 1,
                fontSize: '14px',
                fontWeight: 500,
                color: toast.type === 'error' ? '#991b1b' : toast.type === 'success' ? '#166534' : '#92400e'
              }}
            >
              {toast.message}
            </span>
            <button
              onClick={() => setToast(null)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.05)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <XMarkIcon style={{ width: '20px', height: '20px', color: '#6b7280' }} />
            </button>
          </div>
        </div>
      )}

      {/* Toast Animation Style */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }

        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-12px);
          }
        }
      `}</style>

      <Navbar showHomeButton={true} />

      {/* Main Content */}
      <div style={{ paddingTop: '5rem', paddingBottom: '5rem', minHeight: '100vh' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
              <DocumentArrowUpIcon style={{ width: '2.5rem', height: '2.5rem' }} /> Scan & Extract Faktur
            </h1>
            <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.8)', maxWidth: '600px', margin: '0.5rem auto' }}>
              Upload PDF atau gambar faktur untuk mengekstrak informasi secara otomatis menggunakan AI
            </p>
          </div>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid rgba(239, 68, 68, 0.5)', borderRadius: '12px', padding: '1rem', marginBottom: '1.5rem', color: 'white', textAlign: 'center' }}>
              ⚠️ {error}
            </div>
          )}

          {!selectedFile && !invoiceData && (
            <div onDragEnter={() => setIsDragging(true)} onDragLeave={() => setIsDragging(false)} onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} onClick={handleUploadClick} style={{ border: `3px dashed ${isDragging ? '#ffffff' : 'rgba(255,255,255,0.5)'}`, borderRadius: '20px', padding: '3rem', textAlign: 'center', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' }}>
              <DocumentTextIcon style={{ width: '4rem', height: '4rem', color: 'white', margin: '0 auto 1rem', animation: 'bounce 1.5s ease-in-out infinite' }} />
              <h3 style={{ color: 'white', fontSize: '1.5rem', marginBottom: '0.5rem' }}>{isDragging ? 'Drop file disini!' : 'Drag & Drop atau Klik untuk Upload'}</h3>
              <p style={{ color: 'rgba(255,255,255,0.7)' }}>Mendukung PDF, JPG, PNG, JPEG (Max 10MB)</p>
              <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileSelect} style={{ display: 'none' }} />
            </div>
          )}

          {selectedFile && !invoiceData && (
            <div style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', borderRadius: '20px', padding: '2rem', textAlign: 'center', position: 'relative' }}>
              {/* Cancel Button (X) */}
              <button 
                onClick={resetState}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  zIndex: 10
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.3)'
                  e.currentTarget.style.transform = 'scale(1.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.2)'
                  e.currentTarget.style.transform = 'scale(1)'
                }}
              >
                <XMarkIcon style={{ width: '24px', height: '24px', color: 'white' }} />
              </button>

              {selectedFile.type.startsWith('image/') && (
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                  <img 
                    src={URL.createObjectURL(selectedFile)} 
                    alt="Preview" 
                    style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '12px' }} 
                  />
                </div>
              )}
              {selectedFile.type === 'application/pdf' && (
                <div style={{ marginBottom: '1rem' }}>
                  <DocumentTextIcon style={{ width: '4rem', height: '4rem', color: 'white', margin: '0 auto' }} />
                  <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: '0.5rem' }}>PDF File Ready</p>
                </div>
              )}
              <h3 style={{ color: 'white', marginBottom: '0.5rem', wordBreak: 'break-all', maxWidth: '600px', margin: '0 auto 0.5rem' }}>{selectedFile.name}</h3>
              <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '2rem' }}>Size: {(selectedFile.size / 1024).toFixed(2)} KB</p>

              {isProcessing ? (
                <div>
                  <div 
                    style={{ 
                      width: '40px', 
                      height: '40px', 
                      border: '4px solid rgba(255,255,255,0.3)', 
                      borderTop: '4px solid white', 
                      borderRadius: '50%', 
                      margin: '0 auto 1rem',
                      animation: 'spin 1s linear infinite'
                    }}
                  ></div>
                  <p style={{ color: 'white' }}>🔍 Mengekstrak data...</p>
                </div>
              ) : (
                <button onClick={processFile} style={{ background: 'white', color: '#dc2626', padding: '0.8rem 2rem', borderRadius: '12px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Ekstrak Faktur</button>
              )}
            </div>
          )}

          {invoiceData && (
            <div style={{ marginTop: '2rem' }}>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '2rem' }}>
                <button onClick={downloadJSON} style={{ background: '#10b981', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '12px', border: 'none', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ArrowDownTrayIcon style={{ width: '20px', height: '20px' }} /> Download JSON
                </button>
                <button onClick={resetState} style={{ background: 'white', color: '#dc2626', padding: '0.8rem 1.5rem', borderRadius: '12px', border: 'none', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <DocumentArrowUpIcon style={{ width: '20px', height: '20px' }} /> Scan Baru
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {/* Card 1: Informasi Toko */}
                <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', color: '#1f2937' }}>
                  <h3 style={{ borderBottom: '2px solid #f97316', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <BuildingOfficeIcon style={{ width: '24px', color: '#f97316' }} /> Informasi Toko
                  </h3>
                  <div style={{ fontSize: '0.9rem' }}>
                    <p style={{ marginBottom: '0.5rem' }}><strong>Nama:</strong> {invoiceData.header?.nama_perusahaan || '-'}</p>
                    <p style={{ marginBottom: '0.5rem' }}><strong>Alamat:</strong> {invoiceData.header?.alamat_supplier || '-'}</p>
                    <p style={{ marginBottom: '0.5rem' }}><strong>Telepon:</strong> {invoiceData.header?.no_hp_supplier || '-'}</p>
                    <p style={{ marginBottom: '0.5rem' }}><strong>Email:</strong> {invoiceData.header?.email_supplier || '-'}</p>
                    <p style={{ marginBottom: '0.5rem' }}><strong>Website:</strong> {invoiceData.header?.website_supplier || '-'}</p>
                  </div>
                </div>

                {/* Card 2: Informasi Pelanggan */}
                <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', color: '#1f2937' }}>
                  <h3 style={{ borderBottom: '2px solid #10b981', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <UserIcon style={{ width: '24px', color: '#10b981' }} /> Informasi Pelanggan
                  </h3>
                  <div style={{ fontSize: '0.9rem' }}>
                    <p style={{ marginBottom: '0.5rem' }}><strong>Nama:</strong> {invoiceData.pelanggan?.nama_pelanggan || '-'}</p>
                    <p style={{ marginBottom: '0.5rem' }}><strong>No. Telp:</strong> {invoiceData.pelanggan?.no_hp_pelanggan || '-'}</p>
                    <p style={{ marginBottom: '0.5rem' }}><strong>Alamat:</strong> {invoiceData.pelanggan?.alamat_pelanggan || '-'}</p>
                  </div>
                </div>

                {/* Card 3: Informasi Transaksi */}
                <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', color: '#1f2937' }}>
                  <h3 style={{ borderBottom: '2px solid #3b82f6', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <DocumentIcon style={{ width: '24px', color: '#3b82f6' }} /> Informasi Transaksi
                  </h3>
                  <div style={{ fontSize: '0.9rem' }}>
                    <p style={{ marginBottom: '0.5rem' }}><strong>No. Faktur:</strong> {invoiceData.transaksi?.no_faktur || '-'}</p>
                    <p style={{ marginBottom: '0.5rem' }}><strong>Tanggal:</strong> {invoiceData.transaksi?.tanggal_faktur || '-'}</p>
                  </div>
                </div>

                {/* Card 4: Pembayaran */}
                <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', color: '#1f2937' }}>
                  <h3 style={{ borderBottom: '2px solid #dc2626', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <CurrencyDollarIcon style={{ width: '24px', color: '#dc2626' }} /> Pembayaran
                  </h3>
                  <div style={{ fontSize: '0.9rem' }}>
                    <p style={{ marginBottom: '0.5rem' }}>Subtotal: {formatCurrency(invoiceData.pembayaran?.sub_total || 0)}</p>
                    <p style={{ marginBottom: '0.5rem' }}>Biaya Pengiriman: {formatCurrency(invoiceData.pembayaran?.biaya_pengiriman || 0)}</p>
                    <p style={{ marginBottom: '0.5rem' }}>Diskon: {formatCurrency(invoiceData.pembayaran?.diskon || 0)}</p>
                    <p style={{ marginBottom: '0.5rem' }}>Pajak: {formatCurrency(invoiceData.pembayaran?.pajak || 0)}</p>
                    <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#dc2626', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '2px solid #fee2e2' }}>
                      Total: {formatCurrency(invoiceData.pembayaran?.total || 0)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 5: Daftar Barang */}
              <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', marginTop: '1.5rem', color: '#1f2937', overflowX: 'auto' }}>
                <h3 style={{ borderBottom: '2px solid #8b5cf6', paddingBottom: '0.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                  <ShoppingCartIcon style={{ width: '24px', color: '#8b5cf6' }} /> Daftar Barang
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '2px solid #e5e7eb', background: '#f9fafb' }}>
                      <th style={{ padding: '0.75rem' }}>Nama</th>
                      <th style={{ padding: '0.75rem' }}>Harga</th>
                      <th style={{ padding: '0.75rem' }}>Qty</th>
                      <th style={{ padding: '0.75rem' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceData.items?.map((item, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '0.75rem' }}>{item.nama_barang}</td>
                        <td style={{ padding: '0.75rem' }}>{formatCurrency(item.harga_satuan)}</td>
                        <td style={{ padding: '0.75rem' }}>{item.jumlah}</td>
                        <td style={{ padding: '0.75rem', fontWeight: 'bold', color: '#059669' }}>{formatCurrency(item.total_harga)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { 
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); } 
        }
      `}</style>

      <Footer />
    </div>
  )
}

export default Scan