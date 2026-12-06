# ORBIT — Navigasi Terpadu Mahasiswa

**ORBIT** adalah platform web terpadu yang dirancang untuk mendampingi siswa tingkat akhir dan mahasiswa baru dalam mengeksplorasi jurusan, menemukan strategi belajar adaptif, berkolaborasi dalam proyek kelompok, serta memantau kesejahteraan mental harian (*daily mood check-in* dan jurnal refleksi).

* **Demo Web Publik:** [https://orbit.vercel.app](https://orbit.vercel.app) *(ganti dengan tautan Vercel Anda)*
* **Repositori:** [https://github.com/viriyadhammapratama28-prog/ORBIT](https://github.com/viriyadhammapratama28-prog/ORBIT)

---

## Fitur Utama

1. **Eksplorasi Jurusan & Tes Minat Bakat**
   Pemetaan minat akademik serta rekomendasi program studi yang relevan dengan profil pengguna.
2. **Tanya Jurusan AI**
   Asisten konsultasi interaktif berbasis AI untuk menjawab pertanyaan seputar perkuliahan, adaptasi kampus, dan kesiapan studi.
3. **Metode Belajar & Flashcard**
   Kartu belajar (*flashcard*) interaktif, papan manajemen kartu akademik (*Kanban*), dan latihan kuis adaptif.
4. **Ruang Tim (*Team Room*)**
   Ruang kolaborasi kelompok untuk pengelolaan tugas, pembagian peran, jadwal tenggat, dokumentasi, dan diskusi proyek.
5. **Check-in Suasana Hati & Jurnal Refleksi Harian**
   Pencatatan kondisi emosional harian dengan kalender rekap bulanan, umpan balik validasi AI, serta sinkronisasi *cloud database* otomatis dengan *fallback* penyimpanan lokal.

---

## Arsitektur & Teknologi

* **Framework & Bahasa:** Next.js 14 (App Router), React, TypeScript
* **Styling & UI:** Tailwind CSS
* **Cloud Database:** Supabase (PostgreSQL) dengan pola *Hybrid LocalStorage Fallback* (tetap berjalan normal secara *offline* jika koneksi/kredensial cloud tidak tersedia)
* **Deployment:** Vercel

### Struktur Proyek

```text
src/
├── app/            # Halaman utama dan API routes Next.js
├── controllers/    # Logika bisnis (Auth, Board, Chat, DailyRecord, Major, TeamRoom)
├── lib/            # Konfigurasi klien Supabase & utilitas helper
├── models/         # Lapisan akses data asinkron (Supabase + LocalStorage fallback)
└── views/          # Komponen antarmuka pengguna (Home, Kanban, Calendar, TeamRoom, dll.)


Cara Menjalankan Aplikasi
Anda dapat menjalankan aplikasi ORBIT melalui dua cara: langsung membuka versi web publik tanpa instalasi, atau menjalankannya secara lokal di komputer Anda.

Opsi A: Akses Langsung via Web (Tanpa Instalasi)
Buka tautan demo publik: https://orbit.vercel.app (ganti dengan tautan Vercel Anda).

Pilih akun simulasi/demo yang tersedia pada layar masuk (atau buat profil baru) untuk langsung menguji seluruh fitur.

Opsi B: Menjalankan di Komputer Lokal (Local Setup)
Prasyarat: Pastikan Node.js versi 18.17 atau lebih baru beserta npm sudah terpasang di perangkat Anda.

# 1. Clone repositori
git clone [https://github.com/viriyadhammapratama28-prog/ORBIT.git](https://github.com/viriyadhammapratama28-prog/ORBIT.git)
cd ORBIT

# 2. Instal seluruh dependensi
npm install

# 3. Salin template environment variables (opsional untuk koneksi cloud Supabase)
cp .env.example .env.local

# 4. Jalankan server pengembangan
npm run dev
Setelah server berjalan, buka peramban dan akses http://localhost:3000