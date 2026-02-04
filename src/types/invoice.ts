// Type definitions untuk data faktur

export interface InvoiceItem {
  kode_barang: string
  nama_barang: string
  harga_satuan: number
  jumlah: number
  total_harga: number
}

export interface InvoiceHeader {
  nama_perusahaan: string
  email_supplier: string
  website_supplier?: string
  no_hp_supplier: string
  alamat_supplier: string
}

export interface InvoiceCustomer {
  nama_pelanggan: string
  no_hp_pelanggan: string
  alamat_pelanggan: string
}

export interface InvoiceTransaction {
  no_faktur: string
  tanggal_faktur: string
}

export interface InvoicePayment {
  sub_total: number
  biaya_pengiriman?: number
  pajak: number
  diskon: number
  total: number
}

export interface InvoiceData {
  header: InvoiceHeader
  pelanggan?: InvoiceCustomer
  transaksi: InvoiceTransaction
  items: InvoiceItem[]
  pembayaran: InvoicePayment
}

// Default empty invoice data
export const emptyInvoiceData: InvoiceData = {
  header: {
    nama_perusahaan: '',
    email_supplier: '',
    website_supplier: '',
    no_hp_supplier: '',
    alamat_supplier: ''
  },
  pelanggan: {
    nama_pelanggan: '',
    no_hp_pelanggan: '',
    alamat_pelanggan: ''
  },
  transaksi: {
    no_faktur: '',
    tanggal_faktur: ''
  },
  items: [],
  pembayaran: {
    sub_total: 0,
    pajak: 0,
    diskon: 0,
    total: 0
  }
}
