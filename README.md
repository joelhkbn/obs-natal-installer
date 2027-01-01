# Installer Natal OBS V3

Installer Windows untuk menambahkan empat scene Natal ke **OBS Studio 64-bit** yang sudah terpasang: Logo Reveal dan ucapan, Pembacaan Firman, Kamera dan Nama, serta Countdown 5 menit.

Untuk siapa: operator OBS yang menyiapkan acara Natal di Windows 64-bit. Koleksi OBS, profil, login, dan pengaturan streaming lama tidak disalin ke repo ini.

**Unduh:** [GitHub Releases resmi](https://github.com/joelhkbn/obs-natal-installer/releases/latest) — `Pasang-Natal-OBS-v3.0.1-x64.exe`, `Countdown-Natal-5-Menit.mp4`, dan `SHA256SUMS.txt`.

## Cara pasang

1. Tutup OBS.
2. Jalankan `Pasang-Natal-OBS-v3.0.1-x64.exe`. Tidak perlu ekstrak ZIP atau folder Data terpisah.
3. Buka OBS, lalu pilih **Scene Collection > Natal OBS V3**.
4. Pilih kamera USB/HDMI untuk Pembacaan Firman.
5. Coba semua output di Preview sebelum siaran.

Kalau koleksi atau folder dengan nama itu sudah ada, pemasang berhenti tanpa menimpa.

## Yang perlu diketahui

- EXE belum ditandatangani digital. Tes pemasangan di folder Windows terisolasi lulus; playback langsung di OBS belum diuji.
- Countdown lokal 5 menit memakai Browser Source tanpa audio dan tanpa koneksi keluar. Video MP4 Full HD tersedia sebagai sumber cadangan (nonaktif awal): matikan ikon mata **Countdown Lokal**, lalu nyalakan **Video Countdown - MP4**.
- Musik, foto acara, logo resmi jemaat, kredensial, OBS Portable, dan paket pribadi tidak dibagikan. Latar memakai enam foto Unsplash dan satu kolase Pexels/Unsplash; kredit di [media/assets/stock/KREDIT.md](media/assets/stock/KREDIT.md).
- Font Cinzel dan Great Vibes memakai SIL Open Font License (`media/assets`). Tidak ada rilis biner OBS Studio dari proyek ini.
- Ubah visual, tema, dan tanggal sesuai kebutuhan; hanya gunakan materi yang boleh Anda bagikan.

<details>
<summary>Build dari sumber</summary>

Butuh Windows PowerShell atau PowerShell 7 dengan .NET Framework 4.x 64-bit, Node.js modern, dan FFmpeg dengan filter ASS serta encoder libx264 (FFmpeg tidak disertakan dalam installer).

```powershell
powershell -ExecutionPolicy RemoteSigned -File .\scripts\build.ps1
node .\tests\verify-template.mjs
node .\tests\installer-smoke.mjs
```

EXE mandiri dibangun dari sumber dan aset publik yang tercantum di `scripts/build.ps1`.

</details>
