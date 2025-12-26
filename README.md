# Auto Fill Form - Chrome Extension

Extension Chrome untuk mengisi form secara otomatis dengan data yang telah disimpan.

## 🎯 Fitur

- ✅ Simpan data NIP Atasan, Jabatan Atasan, dan Unit Kerja
- ✅ Isi form otomatis dengan satu klik
- ✅ Data tersimpan secara lokal di browser
- ✅ Deteksi field form yang cerdas (by name, id, atau label)
- ✅ Visual feedback saat form terisi
- ✅ Interface modern dan user-friendly

## 📦 Cara Install

1. **Download/Clone** folder extension ini
2. Buka Chrome dan ketik `chrome://extensions/` di address bar
3. Aktifkan **Developer mode** (toggle di kanan atas)
4. Klik **Load unpacked**
5. Pilih folder extension ini
6. Extension siap digunakan! 🎉

## 🖼️ Icon Extension

Extension ini memerlukan icon. Anda perlu menambahkan 3 file icon:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

Atau Anda bisa menghapus bagian icon dari `manifest.json` jika tidak ingin menggunakan icon.

## 📖 Cara Menggunakan

### 1. Simpan Data
1. Klik icon extension di toolbar Chrome
2. Isi ketiga field:
   - NIP Atasan
   - Jabatan Atasan
   - Unit Kerja
3. Klik tombol **"💾 Simpan Data"**

### 2. Isi Form Otomatis
1. Buka halaman web yang memiliki form target
2. Klik icon extension
3. Klik tombol **"✨ Isi Form Otomatis"**
4. Form akan terisi otomatis dengan data yang telah disimpan!

## 🔍 Deteksi Field Form

Extension ini akan mencari field form dengan cara:

1. **By Name/ID**: Mencari input dengan name atau id yang mengandung:
   - NIP: `nip`, `nip_atasan`, `nipAtasan`
   - Jabatan: `jabatan`, `jabatan_atasan`, `jabatanAtasan`
   - Unit Kerja: `unit_kerja`, `unitKerja`, `unit`

2. **By Label**: Mencari berdasarkan teks label yang mengandung:
   - "NIP Atasan", "NIP"
   - "Jabatan Atasan", "Jabatan"
   - "Unit Kerja", "Unit"

## ⚙️ Kustomisasi

Jika field form di website target menggunakan nama yang berbeda, Anda bisa edit file `content.js`:

```javascript
// Edit array possibleNames sesuai kebutuhan
const nipField = findField(['nip', 'nama_field_anda']);
const jabatanField = findField(['jabatan', 'nama_field_anda']);
const unitKerjaField = findField(['unit_kerja', 'nama_field_anda']);
```

## 🛠️ Troubleshooting

**Form tidak terisi?**
- Pastikan halaman sudah sepenuhnya dimuat
- Periksa nama field di halaman target (gunakan Inspect Element)
- Edit `content.js` untuk menambahkan nama field yang sesuai

**Extension tidak muncul?**
- Pastikan Developer mode sudah aktif
- Refresh halaman `chrome://extensions/`
- Periksa apakah ada error di console

## 📝 File Structure

```
trk autofil/
├── manifest.json       # Konfigurasi extension
├── popup.html          # UI popup extension
├── popup.js           # Logic popup
├── content.js         # Script untuk auto-fill form
├── styles.css         # Styling popup
├── README.md          # Dokumentasi
└── icon*.png          # Icon extension (perlu ditambahkan)
```

## 🔒 Privacy

Extension ini TIDAK mengirim data ke server manapun. Semua data tersimpan secara lokal di browser Anda menggunakan Chrome Storage API.

## 📄 License

Free to use and modify.
