# 3D Office AI Agent Monitoring Hub

Aplikasi pemantauan dan orkestrasi agen AI interaktif berbasis ruang kerja 3D, dikembangkan sesuai dengan dokumen spesifikasi produk **Desain Aplikasi 3D Agen AI.md** (Laporan Riset Terpadu dan PRD: Arsitektur Sistem Manajemen Agen AI Berbasis Ruang Kerja 3D Interaktif).

---

## 🌟 Fitur Utama & Kepatuhan PRD

### 1. Lingkungan Spasial Kantor 3D (FR-01)
- **7 Zona Kantor Terpadu**:
  - **Engineering Bay (`ENG-01`)**: Meja kerja dual monitor untuk *Full-Stack Lead* (Alex Rivera).
  - **Product & Orchestration (`PRD-02`)**: Stasiun perencanaan LangGraph DAG untuk *Product Manager* (Sarah Chen).
  - **QA & Testing Rig (`QA-03`)**: Area eksekusi pengujian otomatis dan *chaos testing* (Elena Rostova).
  - **Research & Knowledge Lab (`RES-04`)**: Stasiun sintesis vektor dan kertas riset (Sophia Lin).
  - **Growth & Marketing Hub (`MKT-05`)**: Meja copywriter dan pengarah narasi produk (Jordan Blake).
  - **Central War Room (`CONF-00`)**: Meja rapat besar dengan cincin hologram tengah untuk diskusi multi-agen.
  - **Security & Server Vault (`SEC-99`)**: Ruang server terlindung dengan rak server LED berkedip dan kontrol isolasi sandbox (Marcus Vance).
  - **Breakout Lounge (`LNG-07`)**: Sofa modern, meja kopi, dan dispenser espresso untuk waktu jeda agen.
- **Visual PBR Berkinerja Tinggi**: Lantai grid modern, dinding eksterior, partisi kaca transparan, pencahayaan terarah dengan *shadow mapping*, serta alokasi VRAM < 300MB untuk kestabilan 60 FPS.

### 2. Navigasi Spasial Dinamis & A* Pathfinding (FR-02)
- Jaring lintasan koridor (*waypoint graph*) mencakup seluruh pintu dan koridor tanpa menembus meja atau dinding.
- Animasi gerak avatar prosedural:
  - Ayunan langkah kaki & tangan saat berjalan (*walking*).
  - Gestur mengetik saat bekerja di meja (*working/typing*).
  - Pendar cincin status saat berpikir (*thinking*).
  - Efek lompatan perayaan saat sprint selesai (*celebrating*).
- Garis laser neon jalur navigasi (*path trail visualizer*) yang dapat dinyalakan/dimatikan.

### 3. Event Streaming Real-Time (FR-03)
- Saluran WebSocket dua arah menggunakan **Socket.IO** dengan latensi koneksi < 500 ms dan *Connection State Recovery*.
- **Live Activity Feed Sidebar**: Menampilkan riwayat kronologis aktivitas, pemanggilan perkakas (*tools*), dan delegasi antar-agen dengan filter level (*ALL*, *TOOL*, *SUCCESS*, *WARNING*, *INFO*).
- **Label 3D HUD Mengambang**: Label nama, status terkini, dan progres tugas di atas setiap kepala avatar 3D.

### 4. Panel Kontrol Inspeksi & Raycasting 3D (FR-04)
- Arahkan kursor (*hover highlight*) dan klik pada avatar 3D mana pun untuk membuka laci inspeksi mendalam:
  - Profil agen, spesifikasi model LLM (Claude 3.5 Sonnet, GPT-4o, Gemini 1.5 Pro, o1-mini, dll.).
  - **Live Thought Stream**: Aliran token penalaran/scratchpad secara langsung dengan efek kursor mesin tik.
  - **Context Window & VRAM Gauge**: Indikator visual pemakaian token memori terhadap batas kapasitas.
  - **Audit Tool Sandbox**: Riwayat pemanggilan perkakas terisolasi dalam kontainer.
  - **Kontrol Human-in-the-Loop (HITL)**: Input instruksi langsung dari operator, tombol *Pause/Resume*, dan *Emergency Quarantine*.

### 5. Observabilitas OpenInference OTel & Keamanan OWASP Agentic (FR-05)
- **Modal Telemetri APM**:
  - Pelacakan bentangan semantik (*semantic spans*): `AGENT`, `LLM`, dan `TOOL`.
  - Durasi latensi P95, akumulasi jumlah token (*prompt* & *completion*), serta estimasi biaya ($USD).
- **Modal OWASP Agentic Security Center**:
  - **ASI05**: Pemantauan isolasi eksekusi kode pada kontainer *sandbox* dengan aturan *deny-by-default egress*.
  - **ASI01**: Pemindai proteksi injeksi prompt tidak langsung (*indirect prompt injection guard*).
  - **ASI07**: Validasi token otorisasi kriptografis komunikasi antar-agen.
  - Manajemen karantina agen secara langsung.

### 6. Skenario Alur Kerja Siap Uji & Tugas Kustom
- **Sprint**: Alur kerja *feature development* terkoordinasi (PM -> Dev -> QA -> Security -> Perayaan).
- **Security**: Respon insiden anomali *egress* di ruang server dengan isolasi *sandbox*.
- **Launch**: Kolaborasi tim riset dan pemasaran untuk peluncuran rilis.
- **Custom Task**: Input instruksi teks kustom bebas yang diurai oleh LangGraph dan dijalankan oleh tim agen di ruang kerja 3D.

---

## 🚀 Panduan Menjalankan Aplikasi

### 1. Menjalankan Server & Klien Bersamaan
Buka terminal di direktori proyek dan jalankan:
```bash
npm run dev
```
Perintah ini akan secara otomatis menjalankan:
- **Backend API & WebSocket Server** pada `http://localhost:3001`
- **Frontend Vite Client** pada `http://localhost:5173`

Buka peramban di `http://localhost:5173`.

### 2. Menjalankan Secara Terpisah (Opsional)
- **Hanya Backend**:
  ```bash
  npm run dev:server
  ```
- **Hanya Frontend**:
  ```bash
  npm run dev:client
  ```

### 3. Membangun untuk Produksi (Build)
```bash
npm run build
```

---

## 🎮 Kontrol Navigasi Spasial 3D

- **Rotasi Kamera (Orbit)**: Klik kiri dan tahan pada area kosong kanvas 3D, lalu geser mouse.
- **Geser Kamera (Pan)**: Klik kanan dan tahan, lalu geser mouse.
- **Perbesar / Perkecil (Zoom)**: Putar roda mouse (*scroll wheel*).
- **Inspeksi Agen**: Klik kiri pada avatar agen 3D mana pun atau pada meja kerjanya.
- **Preset Sudut Kamera**: Gunakan tombol preset di bilah atas:
  - `Overview`: Sudut isometrik seluruh lantai kantor.
  - `Dev Bay`: Sudut fokus ke Engineering Bay.
  - `War Room`: Sudut fokus ke Meja Konferensi Pusat.
  - `Vault`: Sudut fokus ke Ruang Server & Keamanan.
  - `Follow`: Mengikuti posisi agen yang sedang dipilih secara dinamis.
