# KIRANA CANTIK – BUBBLE BLAST 3D
Bubble shooter PWA (HTML5 canvas, JS modular, offline). 500 level, 10 dunia.
## GitHub Pages
1. Buat repo baru, upload semua isi folder ini (index.html di root).
2. Settings → Pages → Branch `main` / root → Save.
3. Buka `https://USERNAME.github.io/REPO/` di Chrome Android → menu ⋮ → "Instal aplikasi". Buka sekali online agar cache selesai.

## Deploy otomatis lewat ZIP (GitHub Actions)
1. Upload `KiranaCantik-BubbleBlast3D.zip` dan `.github/workflows/deploy.yml` ke repo (branch `main`).
2. Settings → Pages → Source: **GitHub Actions**.
3. Tab Actions → workflow berjalan otomatis (atau Run workflow). Hasilnya di `https://USERNAME.github.io/REPO/`.
Jika tidak ada ZIP di root, workflow men-deploy file repo apa adanya.
