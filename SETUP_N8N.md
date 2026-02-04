# Setup N8N untuk FakturAI - Ekstraksi Faktur dengan Gemini AI

## 📋 Langkah 1: Jalankan N8N

Buka terminal baru dan jalankan:
```bash
npx n8n
```

Tunggu sampai muncul:
```
Editor is now accessible via:
http://localhost:5678/
```

Buka browser ke: **http://localhost:5678/**

---

## 🔑 Langkah 2: Dapatkan Gemini API Key

1. Buka: https://aistudio.google.com/app/apikey
2. Login dengan Google Account
3. Klik **"Create API Key"** atau **"Get API Key"**
4. Copy API Key yang didapat (simpan di notepad dulu)

---

## 🛠️ Langkah 3: Buat Workflow Baru di N8N

1. Di N8N Dashboard, klik **"+ Create New Workflow"**
2. Workflow akan terbuka dengan blank canvas

---

## 📦 Langkah 4: Tambahkan Node-Node

### Node 1: Webhook (Trigger)
1. Klik **"+"** atau search **"Webhook"**
2. Pilih **"Webhook"**
3. Settings:
   - **HTTP Method**: `POST`
   - **Path**: `faktur-extract`
   - **Authentication**: `None`
   - **Response Mode**: `Last Node`
4. Klik **"Listen for Test Event"** (akan muncul URL webhook)
5. **Copy URL webhook** ini (contoh: `http://localhost:5678/webhook-test/faktur-extract`)

---

### Node 2: Code (Extract Base64)
1. Klik **"+"** di sebelah kanan Webhook node
2. Search dan pilih **"Code"**
3. Rename node jadi: `Extract Data`
4. Paste code ini:

```javascript
// Ambil data dari webhook
const file = $input.item.json.file;
const filename = $input.item.json.filename;
const filetype = $input.item.json.filetype;

// Extract base64 (hilangkan prefix "data:image/png;base64,")
let base64Data = file;
if (file.includes(',')) {
  base64Data = file.split(',')[1];
}

return {
  json: {
    filename: filename,
    filetype: filetype,
    base64: base64Data
  }
};
```

---

### Node 3: HTTP Request (ke Gemini AI)
1. Klik **"+"** di sebelah kanan Code node
2. Search dan pilih **"HTTP Request"**
3. Rename node jadi: `Call Gemini AI`
4. Settings:
   - **Method**: `POST`
   - **URL**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`
   - **Authentication**: `None` (API key di query parameter)
   - **Send Query Parameters**: ON
     - Name: `key`
     - Value: `PASTE_API_KEY_GEMINI_KAMU_DISINI` ⚠️
   
5. **Send Body**: ON
   - **Body Content Type**: `JSON`
   - **Specify Body**: `Using JSON`
   - **JSON**: Paste JSON ini:

```json
{
  "contents": [
    {
      "parts": [
        {
          "text": "Kamu adalah AI yang ahli dalam membaca dan mengekstrak informasi dari faktur/invoice Indonesia.\n\nAnalisis faktur/invoice ini dan ekstrak SEMUA informasi dalam format JSON yang PERSIS seperti ini:\n\n{\n  \"header\": {\n    \"nama_perusahaan\": \"nama perusahaan/toko yang menerbitkan faktur\",\n    \"email_supplier\": \"email atau website toko/supplier jika ada\",\n    \"no_hp_supplier\": \"nomor telepon toko/supplier\",\n    \"alamat_supplier\": \"alamat lengkap toko/supplier\"\n  },\n  \"pelanggan\": {\n    \"nama_pelanggan\": \"nama pelanggan/pembeli (dari 'Kepada Yth' atau 'Customer')\",\n    \"no_hp_pelanggan\": \"nomor telepon pelanggan jika ada\",\n    \"alamat_pelanggan\": \"alamat pengiriman/pelanggan jika ada\"\n  },\n  \"transaksi\": {\n    \"no_faktur\": \"nomor faktur/invoice\",\n    \"tanggal_faktur\": \"tanggal faktur dalam format lengkap (contoh: 18 April 2013)\"\n  },\n  \"items\": [\n    {\n      \"kode_barang\": \"kode item/SKU jika ada, jika tidak ada isi string kosong\",\n      \"nama_barang\": \"nama produk/jasa\",\n      \"harga_satuan\": 0,\n      \"jumlah\": 0,\n      \"total_harga\": 0\n    }\n  ],\n  \"pembayaran\": {\n    \"sub_total\": 0,\n    \"pajak\": 0,\n    \"diskon\": 0,\n    \"total\": 0\n  }\n}\n\nATURAN PENTING:\n- Semua angka dalam format number murni (hapus Rp, titik pemisah ribuan, koma desimal)\n- Contoh: \"Rp 1.500.000\" atau \"1.500\" menjadi 1500 (angka bulat)\n- Contoh: \"79.900\" menjadi 79900\n- Jika data tidak ada, isi dengan string kosong \"\" untuk text atau angka 0 untuk number\n- HANYA return JSON MURNI, TIDAK ADA text tambahan, tidak ada markdown, tidak ada penjelasan\n- Pastikan struktur JSON PERSIS sama dengan template\n- Baca SEMUA item barang dalam tabel faktur\n- Sub total adalah jumlah semua item sebelum pajak dan diskon\n- Total akhir = sub_total + pajak - diskon + biaya_pengiriman (jika ada)\n- Perhatikan DETAIL angka dengan teliti, pastikan perhitungan benar\n\nSekarang ekstrak data dari gambar faktur berikut:"
        },
        {
          "inline_data": {
            "mime_type": "={{ $json.filetype }}",
            "data": "={{ $json.base64 }}"
          }
        }
      ]
    }
  ]
}
```

⚠️ **PENTING**: Ganti `PASTE_API_KEY_GEMINI_KAMU_DISINI` dengan API Key Gemini yang sudah kamu copy!

---

### Node 4: Code (Parse Response)
1. Klik **"+"** di sebelah kanan HTTP Request node
2. Search dan pilih **"Code"**
3. Rename node jadi: `Parse JSON`
4. Paste code ini:

```javascript
// Ambil response dari Gemini
const response = $input.item.json;

try {
  // Extract text dari response Gemini
  const textResponse = response.candidates[0].content.parts[0].text;
  
  // Cari JSON di dalam text (kadang Gemini return dengan backticks atau text tambahan)
  let jsonMatch = textResponse.match(/\{[\s\S]*\}/);
  
  if (jsonMatch) {
    const parsedData = JSON.parse(jsonMatch[0]);
    
    // Return data yang sudah di-parse
    return {
      json: parsedData
    };
  } else {
    // Jika tidak ada JSON, return error
    return {
      json: {
        error: "Tidak dapat menemukan JSON dalam response",
        raw_response: textResponse
      }
    };
  }
} catch (error) {
  // Handle error parsing
  return {
    json: {
      error: "Error parsing response: " + error.message,
      raw_response: response
    }
  };
}
```

---

### Node 5: Respond to Webhook
1. Klik **"+"** di sebelah kanan Parse JSON node
2. Search dan pilih **"Respond to Webhook"**
3. Settings:
   - **Response Code**: `200`
   - **Response Body**: `Using Fields Below`
   - Klik **"Add Option"** → **"Response Headers"**
     - Name: `Content-Type`
     - Value: `application/json`

Node ini akan otomatis return data dari node sebelumnya.

---

## 💾 Langkah 5: Save & Activate Workflow

1. Klik **nama workflow** di atas (default: "My workflow") → ganti jadi: **"FakturAI - Ekstrak Faktur"**
2. Klik **"Save"** (tombol disk icon di kanan atas)
3. Toggle switch **"Inactive"** → **"Active"** (kiri atas)
4. Copy **Production Webhook URL** yang muncul (contoh: `http://localhost:5678/webhook/faktur-extract`)

---

## 🔗 Langkah 6: Update Frontend (FakturAI)

1. Buat file `.env` di root folder FakturAI:

```bash
VITE_WEBHOOK_URL=http://localhost:5678/webhook/faktur-extract
```

⚠️ **Ganti URL** dengan Production Webhook URL dari N8N (yang kamu copy di step 5)

2. Restart Vite dev server (tekan Ctrl+C di terminal, lalu `npm run dev` lagi)

---

## 🧪 Langkah 7: Testing

### Test di N8N:
1. Klik node **Webhook** → **"Listen for Test Event"**
2. Di frontend FakturAI, upload gambar faktur
3. Klik **"Ekstrak Faktur"**
4. Lihat data flow di N8N - semua node harus hijau ✅
5. Check response di frontend

### Debug Jika Error:
- **Klik setiap node** di N8N untuk lihat input/output data
- **Node Webhook**: Pastikan menerima data file base64
- **Node Call Gemini AI**: Check response dari Gemini
- **Node Parse JSON**: Pastikan JSON ter-parse dengan benar

---

## 📊 Struktur Data yang Diharapkan

Frontend mengirim:
```json
{
  "filename": "faktur.jpg",
  "filetype": "image/jpeg",
  "filesize": 123456,
  "file": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

N8N return:
```json
{
  "header": {
    "nama_perusahaan": "Toko Langgeng Jaya",
    "email_supplier": "www.langgengjaya.com",
    "no_hp_supplier": "(0331) 777-8888",
    "alamat_supplier": "Jl. Cipendeu no. 123"
  },
  "pelanggan": {
    "nama_pelanggan": "James",
    "no_hp_pelanggan": "085625461325",
    "alamat_pelanggan": "Jl. Kertajaya No.90 Surabaya"
  },
  "transaksi": {
    "no_faktur": "201304180001",
    "tanggal_faktur": "18 April 2013"
  },
  "items": [
    {
      "kode_barang": "",
      "nama_barang": "4ever Ink Black",
      "harga_satuan": 12500,
      "jumlah": 1,
      "total_harga": 12500
    },
    {
      "kode_barang": "",
      "nama_barang": "4ever Ink Cyan",
      "harga_satuan": 12500,
      "jumlah": 2,
      "total_harga": 25000
    },
    {
      "kode_barang": "",
      "nama_barang": "Cutter",
      "harga_satuan": 1800,
      "jumlah": 3,
      "total_harga": 5400
    },
    {
      "kode_barang": "",
      "nama_barang": "Nutri-Biotech 300mg",
      "harga_satuan": 3000,
      "jumlah": 4,
      "total_harga": 12000
    }
  ],
  "pembayaran": {
    "sub_total": 54900,
    "pajak": 0,
    "diskon": 0,
    "total": 79900
  }
}
```

---

## 🎯 Tips & Troubleshooting

### Gemini API Error "API Key not found":
- Pastikan API Key sudah benar
- Check di parameter `key` bukan di header

### Response format salah:
- Check di node "Parse JSON" apakah JSON ter-extract dengan benar
- Kadang Gemini return dengan markdown code block (```json```) - regex akan handle ini

### CORS Error dari Frontend:
- N8N secara default sudah allow CORS
- Pastikan URL di `.env` benar

### Webhook tidak menerima request:
- Pastikan workflow sudah **Active**
- Gunakan **Production Webhook URL**, bukan Test URL

---

## 🚀 Next Steps

Setelah berhasil:
1. Test dengan berbagai format faktur
2. Improve prompt Gemini jika akurasi kurang
3. Deploy N8N ke cloud (n8n.io, Railway, dll)
4. Update `VITE_WEBHOOK_URL` dengan URL cloud

---

**Selamat mencoba! 🎉**
Jika ada error, screenshot dan tanyakan ke saya!
