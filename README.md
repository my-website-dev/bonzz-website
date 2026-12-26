# Bonzz Website

Website aplikasi buatan /Bonzz. HTML, CSS, dan JavaScript biasa, tanpa proses build.

## Cara online (Termux)

1. Buat repository baru di github.com, misalnya `bonzz-website` (Public, tanpa README).
2. Di repository: **Settings > Pages > Source: GitHub Actions**.
3. Di Termux:

```bash
pkg install git unzip gh -y
termux-setup-storage
unzip ~/storage/downloads/bonzz-website.zip -d ~/
cd ~/bonzz-website
gh auth login
gh auth setup-git
git init -b main
git add .
git commit -m "Bonzz Website"
git remote add origin https://github.com/USERNAME/bonzz-website.git
git push -u origin main
```

Ganti `USERNAME` dengan nama akun GitHub kamu. Kalau git minta identitas:
`git config --global user.name "Nama"` dan `git config --global user.email "email@kamu"`.

4. Buka tab **Actions**, tunggu centang hijau. Alamatnya:
   `https://USERNAME.github.io/bonzz-website/`

## Jadwal

- 30 Desember 2026 18.00 WIB: tombol Download muncul otomatis.
- 4 Januari 2027 18.00 WIB: BlenBonz pindah otomatis ke "Aplikasi Rilis".

Ubah di `site/js/config.js` (`rilis` dan `hariPindah`).
Kalau mengganti APK, timpa `site/assets/apk/BlenderMobile.apk` lalu push lagi.

## Catatan

Tombol download hanya disembunyikan oleh halaman. Di repository Public, orang yang
tahu lokasi file tetap bisa mengambil APK sebelum jadwal. Kalau harus benar-benar
rahasia, jangan push file APK sebelum 30 Desember.
