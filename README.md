# Installer Natal OBS V3

Installer Windows untuk memasang empat adegan Natal pada **OBS Studio 64-bit yang sudah terpasang**. Koleksi OBS, profil, login, dan pengaturan streaming lama tidak disalin ke repo ini.

- Logo Reveal dan ucapan (logo bintang contoh).
- Pembacaan Firman dengan sumber kamera USB/HDMI yang dipilih manual.
- Kamera dan Nama dengan lower third asli OBS (grup Nama/Jabatan).
- Countdown lokal 5 menit berbasis Browser Source, tanpa audio dan tanpa koneksi keluar. Ada juga video MP4 Full HD yang sudah terpasang sebagai sumber cadangan (nonaktif awal). Untuk memilih MP4, matikan ikon mata Countdown Lokal lalu nyalakan Video Countdown - MP4. Termasuk enam foto Unsplash dan satu kolase Pexels/Unsplash yang dipakai sebagai latar.

## Build di Windows

Gunakan Windows PowerShell atau PowerShell 7 dengan .NET Framework 4.x 64-bit. Build memerlukan Node.js modern dan FFmpeg dengan filter ASS serta encoder libx264. FFmpeg tidak disertakan dalam installer.

```powershell
powershell -ExecutionPolicy RemoteSigned -File .\scripts\build.ps1
node .\tests\verify-template.mjs
node .\tests\installer-smoke.mjs
```

EXE mandiri dibangun dari sumber dan aset publik yang tercantum di `scripts/build.ps1`. Tutup OBS, jalankan **Pasang-Natal-OBS-v3.0.1-x64.exe** langsung (tidak perlu ZIP atau folder Data); lalu buka **Scene Collection > Natal OBS V3**. Bila koleksi atau folder dengan nama itu sudah ada, pemasang berhenti tanpa menimpa. Pilih perangkat HDMI/kamera sebelum siaran. Coba semua output di Preview terlebih dulu.

## Isi repo

Pemasang C#, template koleksi tanpa perangkat tersimpan, HTML/CSS/JS dan aset demo netral. Musik, foto acara, logo resmi jemaat, countdown video acara yang lama, rekaman, kredensial, OBS Portable, dan paket pribadi tidak dibagikan. Ubah visual, tema dan tanggal sesuai kebutuhan dan hanya gunakan materi yang boleh Anda bagikan. Font Cinzel dan Great Vibes memakai SIL Open Font License, lihat file lisensi di `media/assets`. [Kredit media stok](media/assets/stock/KREDIT.md) mencatat sumber dan lisensinya. Tidak ada rilis biner OBS Studio dari proyek ini.

## Unduh

Buka [GitHub Releases](https://github.com/joelhkbn/obs-natal-installer/releases) untuk EXE installer mandiri dan MP4 Countdown 5 Menit yang bisa diputar langsung. MP4 tidak berisi musik; video memakai kolase dengan kredit di `media/assets/stock/KREDIT.md`.
