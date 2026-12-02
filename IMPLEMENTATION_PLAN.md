> Migrasi ke dashboard.apbn.catalogue.mfe selesai. Dokumen MFE-only di bawah adalah acuan historis; integrasi data W02 dan W03 kini menggunakan backend APBN.

> Temuan repo API/MFE dan hasil discovery BPS untuk W02 yang lebih baru dicatat di CATATAN_INTEGRASI_W02.md. Rencana dan kontrak integrasi backend perlu direvisi mengikuti keputusan platform.

> W02: pengguna telah memverifikasi data aktual BPS tampil di shell melalui MFE dan API lokal pada 2 Desember 2026. Endpoint lokal terautentikasi mengembalikan Q3 2026 5,47% dan lima komponen. Integrasi lokal selesai; deployment demo, konfigurasi bersama, dan kesiapan rilis tetap perlu diverifikasi.

> W03: API dan MFE menggunakan seri BPS MoM `2262` dan YoY `2263` (basis 2022=100). Pengguna telah mengonfirmasi data tampil di shell melalui API lokal; November 2026 yang divalidasi adalah YoY 3,01% dan MoM −0,04%. **Data integrated** dicentang untuk integrasi lokal. Deployment demo dan Release ready tetap terbuka. Pada `pnpm start`, W02/W03/W04 otomatis memakai `http://localhost:5001`; build production memakai `environment.apiUrl`.

> W04: Pengguna mengonfirmasi JISDOR, BI-Rate, dan cadangan devisa aktual tampil di shell melalui API lokal. **Data integrated** dicentang untuk integrasi lokal; deployment, cakupan historis dan gate rilis tetap terbuka.

> W04, pengujian awal 2 Desember 2026: JISDOR 1 Desember 2026 sebesar Rp18.392/USD dan BI-Rate 18 November 2026 sebesar 6%. Halaman indikator moneter BI mengalami connection reset; tindak lanjut menggunakan halaman ringkasan dicatat di bawah. Grafik memakai titik lebih kecil dengan area hover tetap luas.

> W04, tindak lanjut 2 Desember 2026: proses API berhasil membaca halaman ringkasan indikator resmi BI tanpa cookie dan memperoleh cadangan devisa 30 Oktober 2026 sebesar 146,765 miliar USD (146.765 juta USD). Tes mapping, kegagalan parsial, dan cache lulus. Halaman BI-Rate mengembalikan 10 observasi dari 17 Maret hingga 18 November 2026; cakupan penuh 12 bulan belum tersedia. Pengguna mengonfirmasi ketiga indikator tampil di shell melalui API lokal.

# Implementation Plan — 12 Widget Makroekonomi MFE

Status: **Prototype First, Integration Incrementally**; prototipe W01–W12 telah diverifikasi pengguna untuk tampilan dan interaksi. Data aktual belum terintegrasi. Pembaruan: 1 Desember 2026. Bacaan wajib: `PRD_Penambahan_12_Widget_Makroekonomi_Core_APBN_MFE_Only.md`, `AUDIT_TAHAP_0_WIDGET_MAKROEKONOMI_MFE_ONLY.md`, `ENDPOINT_VALIDATION_REPORT.md` dan `Daftar_Endpoint_Data_Makroekonomi_Core_APBN.xlsx`.

**Pembaruan 2 Desember 2026:** W02 dan W03 berhasil menampilkan data BPS aktual di shell melalui API lokal. W02/W03/W04 otomatis memilih `localhost:5001` saat `pnpm start`; build production tetap memakai `environment.apiUrl`. Pengguna mengonfirmasi verifikasi UI/keyboard W01–W12. Widget lain memakai data contoh sesuai arahan presentasi; ukuran minimum shell, keamanan, sumber, dan kesiapan rilis tetap perlu diverifikasi.

**Bukti terbaru:** Vitest makroekonomi 12 file / 58 tes lulus; build development berhasil. Build production untuk konfigurasi yang memuat data contoh telah berhasil diperiksa sebelumnya. Data contoh diperluas pada commit `9546ec8`; observasi harian dan pasangan mitra/komoditas tetap terbatas. Penjelasan lama di bawah yang menyebut build tanpa fixture, label contoh terlihat, atau verifikasi UI/interaksi masih terbuka merupakan riwayat dan digantikan oleh pembaruan ini.

### Status P00 setelah review

- **P00-T01 — In progress / blocked sebagian** `[ ]`: discovery BPS untuk W02 berhasil dari PowerShell pengguna: subject 169, var 108, seri YoY triwulanan, histori 2019–Q3 2026 dan nilai komponen telah divalidasi. Ketentuan BPS menyatakan token API unik dan rahasia; penggunaan key dari browser MFE belum disetujui atau dibuktikan aman. CORS/CSP shell, hak public-client, dan sumber widget lain masih terbuka. Rincian bukti: `ENDPOINT_VALIDATION_REPORT.md` §4.
- **P00-T02 — Sebagian selesai** `[ ]`: analisis keu-ui, pilihan grafik, ukuran grid dan pola UI tercatat di §2.1–2.4. Chart.js telah disetujui dan dipasang; dimensi host dan verifikasi visual shell masih terbuka.
- **P01-A/W03 prototipe terverifikasi pengguna**; integrasi data asli P01-B menunggu gate sumber. Pengguna menyetujui Chart.js dengan modular import tanpa wrapper tambahan. P00-T01/T02 tetap terbuka untuk gate sumber, ukuran minimum shell, dan verifikasi lain yang belum terpenuhi.

## 1. Keputusan implementasi dan progress

- Scope 12 widget W01–W12 dalam MFE; **tanpa W13**, perubahan Postur APBN, backend, BFF/proxy, database, scheduler, infrastruktur, shell atau bypass CORS/CSP. Build saat ini memakai data contoh untuk presentasi. Sumber aktual hanya dikonsumsi setelah gate; tidak mengganti sumber tanpa persetujuan.
- Key rahasia tidak masuk bundle, konfigurasi publik, browser storage, fixture, log atau repo. Bearer shell tidak dikirim ke provider publik. Respons dan contoh bebas kredensial/PII. Akses sementara untuk discovery bukan otorisasi public-client produksi.
- Saat ini tidak ada sumber `Ready` dalam matriks. Gate satu sumber **tidak menghentikan** pekerjaan sumber lain. Build saat ini menampilkan data contoh untuk presentasi, bukan data aktual; rilis penuh memerlukan seluruh indikator inti dan gate yang relevan.
- **Prototype/UI completed**: tampilan prototipe telah diverifikasi pengguna. **Interaction completed**: filter, detail dan keyboard telah diverifikasi pengguna. **Data integrated**: data asli indikator inti telah tampil di shell; lingkungan pembuktian dicatat per widget. **Release ready**: seluruh indikator inti, Wxx-AC, AC global, keamanan, hak penggunaan, dan review rilis selesai. Keempatnya dilacak terpisah.

| Widget | Prioritas | Kode prototipe | Prototype/UI completed | Interaction completed | Data integrated | Release ready | Gate utama |
| --- | --- | --- | --- | --- | --- | --- | --- |
| W01 Ringkasan | P1 | Dibuat | [x] | [x] | [ ] | [ ] | E01/E02/E03/E06/E16 |
| W02 Pertumbuhan | P1 | Dibuat | [x] | [x] | [x] | [ ] | E01 terintegrasi lokal; E09 pendukung |
| W03 Inflasi | P1 | Dibuat | [x] | [x] | [x] | [ ] | E01 terintegrasi lokal; E09 pendukung |
| W04 Moneter/kurs | P1 | Dibuat | [x] | [x] | [x] | [ ] | E02/E03/E04 |
| W05 Perdagangan Indonesia | P1 | Dibuat | [x] | [x] | [x] | [ ] | E01; E04/E09/E21 pendukung |
| W06 Komoditas | P1 | Dibuat | [x] | [x] | [x] | [ ] | E16/E17; CPO Narwhal tertinggal |
| W07 Pasar/SBN | P1 | Dibuat | [x] | [x] | [ ] | [ ] | FRED DGS10 + BI SDDS lokal; yield SBN/asing belum tersedia |
| W08 Pekerjaan/kemiskinan | P2 | Dibuat | [x] | [x] | [ ] | [ ] | E01; E09 pendukung |
| W09 Ekonomi global | P2 | Dibuat | [x] | [x] | [ ] | [ ] | E09; E10/E11/E14 sesuai seri |
| W10 Moneter AS | P2 | Dibuat | [x] | [x] | [ ] | [ ] | E12; E20 pendukung |
| W11 Stabilitas keuangan | P2 | Dibuat | [x] | [x] | [ ] | [ ] | E04/E07/E08; E15 pendukung |
| W12 Perdagangan global | P2 | Dibuat | [x] | [x] | [ ] | [ ] | E13/E21; E01/E09 pendukung |

**Kode prototipe dan verifikasi pengguna:** W01–W12 sudah dibuat dan diuji pengguna untuk tampilan serta interaksi. Integrasi aktual dan release tetap terbuka.

Data contoh telah diperluas, termasuk gas alam, DXY, indikator stabilitas tambahan, dan konteks perdagangan global. Cakupan dan frekuensi contoh tetap tidak membuktikan ketersediaan atau definisi data aktual. Checkbox task fase di bawah tetap mengikuti seluruh acceptance criteria masing-masing, bukan hanya verifikasi UI dan interaksi.

### Riwayat pengerjaan prototipe

Bagian ini mempertahankan catatan saat pengujian dilakukan. Pernyataan lama mengenai status centang, konfigurasi build, fixture, dan data contoh telah digantikan oleh status terkini di atas.

<details>
<summary>Catatan historis pengembangan dan pengujian</summary>

**W01 dalam verifikasi:** elemen `remote-oa-catalogue-ringkasan-makroekonomi-element` menampilkan enam indikator dengan periode dan sumber masing-masing, serta modal detail lokal. Preview menyusun data dari fixture W02/W03/W04/W06/W07 dan memberi label simulasi; konfigurasi build normal menggunakan entry tanpa fixture. Tes otomatis: 20 file / 73 tes lulus; build development dan production selesai. Marker fixture pernah ditemukan pada output workspace saat server preview berjalan; pemeriksaan lanjutan pada build terisolasi dicatat di bawah. Browser otomatis tidak tersedia: visual dan keyboard browser mandiri maupun shell belum diuji, sehingga status prototype dan interaksi tetap terbuka. Integrasi data, navigasi lintas widget dan ukuran grid akhir belum diverifikasi.

**W04 status integrasi:** W04 memanggil API APBN tanpa fixture. Proses API berhasil mengambil JISDOR dari XML BI, BI-Rate dari tabel resmi, dan cadangan devisa dari halaman ringkasan indikator BI. Tes parser, partial failure, cache, dan kegagalan provider lulus. Pengguna mengonfirmasi ketiganya tampil di shell melalui API lokal. Riwayat BI-Rate 12 bulan, hak penggunaan, dan release masih perlu diverifikasi.

**W05 kesiapan discovery 2 Desember 2026:** BPS `196/497/498` untuk ekspor, impor, dan neraca Indonesia bulanan berhasil diuji untuk 2025–Oktober 2026; seri resmi neraca cocok dengan selisih untuk 22 bulan. BPS `2364` menyediakan transaksi berjalan triwulanan bersumber BI; World Bank `BN.CAB.XOKA.GD.ZS` memberikan rasio tahunan melalui JSON; cadangan devisa telah tersedia di layanan W04. Bukti rinci dan status tersedia di laporan endpoint. Kesiapan discovery cukup untuk membuat rencana integrasi, bukan bukti implementasi atau release; W05 Data integrated tetap terbuka.

**W05 implementasi lokal 2 Desember 2026:** API dan MFE telah dihubungkan ke sumber aktual; uji langsung service menghasilkan Oktober 2026 ekspor 27,8344, impor 26,182 dan neraca 1,6524 miliar USD, serta tiga rincian sumber BI/BPS/World Bank. Tes service dan regresi MFE lulus. Pengguna mengonfirmasi data aktual tampil di shell melalui API lokal; Data integrated dicentang untuk integrasi lokal.

**W05 status integrasi:** API mengambil ekspor, impor, neraca resmi dan transaksi berjalan BPS, cadangan devisa BI, serta rasio tahunan World Bank; MFE memanggil API tanpa fixture. Uji service langsung, 63 tes MFE, dan build development kedua repository lulus. Pengguna memverifikasi tampilan data aktual di shell melalui API lokal. Release tetap terbuka; mitra/HS belum terintegrasi.

**W06 integrasi parsial, 2 Desember 2026:** API lokal mengambil empat seri aktual melalui FRED: Brent EIA, batu bara Australia IMF, nikel IMF, dan gas Henry Hub IMF. Metadata dan 12 observasi per seri terbaca dari proses .NET; uji parser, cache dan kegagalan parsial lulus, demikian juga 64 tes MFE serta build API dan build MFE development/production. MFE telah diarahkan ke API; pengujian shell dan keenam seri aktual belum selesai, sehingga Data integrated dan Release ready tetap terbuka. Catatan lama di bawah adalah riwayat dan tidak menggambarkan implementasi terkini.

**Pembaruan W06 Narwhal:** pengguna mengonfirmasi endpoint lokal berhasil mengembalikan empat seri FRED. Emas World Bank Pink Sheet melalui Narwhal kini juga tervalidasi dengan 12 observasi dan dihubungkan pada API; masih perlu diperiksa pada shell. CPO Narwhal terakhir November 2026, sedangkan Kemendag sudah menetapkan Desember 2026, sehingga CPO tetap kosong hingga freshness tervalidasi. Data integrated dan Release ready tetap terbuka.

**Keputusan CPO berikutnya:** pengguna menyetujui penggunaan Narwhal meskipun publikasinya tertinggal. Pengguna mengonfirmasi enam seri, grafik, dan rincian CPO tampil di shell melalui API lokal. Interaction completed tetap dicentang berdasarkan verifikasi interaksi pengguna; Data integrated juga dicentang, sedangkan Release ready menunggu gate rilis. Atas arahan pengguna, keterangan periode berakhir dan tanggal berlaku tambahan dihilangkan dari tampilan; bulan observasi tetap tampil, dan keterlambatan sumber tetap dicatat di laporan endpoint.

**W07 discovery 2 Desember 2026:** FRED DGS10 dan unduhan histori IHSG BI SDDS berhasil diuji dari .NET lokal. Dokumen kepemilikan nonresiden DJPPR tersedia melalui BI tetapi discovery terbaru dan histori otomatis belum terbukti. Yield 10Y pada ADB bersumber terutama dari Bloomberg dengan pembatasan penggunaan; feed berizin dan histori masih perlu dipastikan. Plan integrasi bertahap dapat disusun, tetapi data inti belum seluruhnya siap; Interaction completed tetap tercentang sesuai verifikasi UI sebelumnya, Data integrated dan Release ready tetap terbuka. Lihat laporan endpoint untuk unit, tanggal, bukti dan gate.

**W07 implementasi lokal 2 Desember 2026:** API APBN dan MFE memakai endpoint `makroekonomi/pasar-sbn`. Uji service lokal membaca FRED DGS10 (260 observasi harian, terakhir 30 November 2026 4,93%) dan IHSG BI SDDS (239 observasi, terakhir 30 November 2026 5.394,30 poin). Pengguna mengonfirmasi data tampil di shell melalui API lokal; **Interaction completed** tetap dicentang berdasarkan verifikasi interaksi sebelumnya. Yield SBN 10Y, kepemilikan asing, dan utang pemerintah belum tersedia; spread tidak dihitung tanpa tanggal observasi yang sama. Uji mapping/cache/kegagalan parsial backend dan 64 tes MFE lulus; setelah perbaikan field nilai kosong, 4 tes W07 lulus. Build API serta MFE development/production lulus pada implementasi awal. **Data integrated** dan **Release ready** tetap terbuka karena cakupan data belum lengkap dan hak penayangan IHSG serta akses deployment belum diverifikasi.

**W06 discovery 2 Desember 2026:** file harga bulanan World Bank berhasil diakses .NET 10 lokal dan memuat 12 bulan untuk Brent, batubara Australia, nikel LME, emas, dan gas Henry Hub; lima seri kandidat dicocokkan ke PDF Oktober 2026. Seri Palm oil World Bank untuk 2026 menggunakan RBD Malaysia, sehingga tidak boleh dilabeli CPO mentah. Sumber CPO atau keputusan perubahan label, benchmark coal/gas, hak penggunaan, dan akses deployment masih terbuka; lihat laporan endpoint. Data integrated dan release tetap terbuka.

**Keputusan CPO W06:** pengguna memilih harga referensi CPO Kemendag Indonesia dalam USD/ton. Publikasi resmi November/Desember 2026 dapat ditemukan dan dibaca, namun cara pengambilan histori 12 bulan serta pembaruan otomatis yang andal belum terbukti; CPO tetap blocker tersendiri. Harga referensi tersebut digunakan untuk pungutan ekspor dan bukan spot. Lima seri World Bank dapat direncanakan secara independen; benchmark, hak penggunaan, dan pengujian deployment tetap terbuka.

**W06 dalam verifikasi:** elemen `remote-oa-catalogue-komoditas-element` menyediakan lima seri simulasi berlabel, pilihan komoditas, tren, filter 6/12 bulan dan rincian; gas alam tetap belum tersedia karena benchmark belum dipetakan. Perubahan bulanan hanya dihitung dari dua nilai berurutan yang tersedia dan pembanding bukan nol. Preview menyuntikkan fixture; build normal tetap unavailable. Tes otomatis: 18 file / 66 tes lulus; build development dan production berhasil, dan pencarian marker fixture W06 pada JS/JSON produksi tidak menemukan kecocokan. Browser otomatis tidak tersedia, sehingga verifikasi visual dan keyboard pada browser mandiri maupun shell belum dilakukan; status prototype dan interaksi tetap terbuka. Integrasi E16/E17, benchmark gas dan ukuran grid akhir belum diverifikasi.

**W07 dalam verifikasi:** elemen `remote-oa-catalogue-pasar-sbn-element` menyediakan simulasi berlabel untuk yield SBN 10Y, IHSG, kepemilikan asing, UST 10Y dan konteks utang; pilihan seri, filter 6/12 bulan dan rincian tersedia. Spread dihitung dalam bps hanya pada tanggal yang sama. Preview memakai fixture; build normal tetap unavailable. Tes otomatis: 19 file / 69 tes lulus, build development dan production berhasil, dan pencarian marker fixture W07 pada JS/JSON produksi tidak menemukan kecocokan. Browser otomatis tidak tersedia: visual dan keyboard browser mandiri maupun shell belum diuji, sehingga status prototype dan interaksi tetap terbuka. Integrasi sumber, lisensi, ukuran grid dan tampilan shell belum diverifikasi.

**W08 dalam verifikasi:** elemen `remote-oa-catalogue-ketenagakerjaan-kemiskinan-element` menyediakan dua KPI dan grafik survei terpisah, filter 4/8 semester, serta rincian dengan fixture simulasi; masing-masing seri dapat tidak tersedia secara independen. Build normal menggunakan status unavailable. Tes otomatis: 21 file / 76 tes lulus; build development dan production berhasil pada salinan terisolasi. Browser otomatis tidak tersedia: visual dan keyboard browser mandiri maupun shell belum diuji, sehingga status prototype dan interaksi tetap terbuka. Integrasi BPS dan ukuran grid akhir belum diverifikasi.

**W09 dalam verifikasi:** elemen `remote-oa-catalogue-ekonomi-global-element` menyediakan tabel, grafik perbandingan, filter negara/tahun/indikator dan rincian historis untuk tiga negara dengan fixture simulasi. Status aktual/estimasi/proyeksi dan vintage diberi label; data IMF/OECD tetap belum tersedia. Tes otomatis: 22 file / 79 tes lulus; build development dan production berhasil pada salinan terisolasi, dan pencarian marker fixture W09 pada JS/JSON produksi tidak menemukan kecocokan. Browser otomatis tidak tersedia: visual dan keyboard browser mandiri maupun shell belum diuji, sehingga status prototype dan interaksi tetap terbuka. Integrasi sumber, daftar negara final dan ukuran grid belum diverifikasi.

**W10 dalam verifikasi:** elemen `remote-oa-catalogue-moneter-as-element` menyediakan lima indikator simulasi, pilihan seri dan periode, rincian, serta tren spread UST 10Y–2Y dalam bps; tanggal tidak cocok dan nilai hilang menjadi celah. FEDFUNDS ditandai effective rate bulanan dan CPIAUCSL sebagai indeks, bukan inflasi. Tes otomatis: 23 file / 86 tes lulus; build development dan production berhasil di salinan terisolasi, dan pencarian marker fixture W10 pada JS/JSON produksi tidak menemukan kecocokan. Browser otomatis tidak tersedia: visual dan keyboard browser mandiri maupun shell belum diuji; kedua status tetap terbuka. Integrasi FRED, hak DXY, ukuran grid dan shell belum diverifikasi.

**W11 dalam verifikasi:** elemen `remote-oa-catalogue-stabilitas-keuangan-element` menyediakan tujuh indikator simulasi dengan sumber, cakupan, satuan dan periode masing-masing; filter, rincian dan grafik satu seri tersedia. Tanggal LPS menyatakan awal berlaku dan grafik bertingkat. Asuransi, dana pensiun, simpanan yang dijamin dan BIS belum tersedia. Tes otomatis: 24 file / 89 tes lulus; build development dan production berhasil dalam salinan terisolasi dan marker fixture W11 tidak ditemukan pada JS/JSON produksi. `ng test` gagal karena builder tes tidak menemukan stylesheet `index` existing; Vitest langsung lulus. Browser standalone dan shell tidak tersedia untuk pemeriksaan visual dan keyboard, sehingga kedua status tetap terbuka. Integrasi sumber dan ukuran grid akhir belum diverifikasi.

**W12 dalam verifikasi:** elemen `remote-oa-catalogue-perdagangan-global-element` menyediakan tren indeks volume dan contoh perbandingan nilai nominal mitra/komoditas dengan filter tahun, arus, versi dan kode HS. Fixture simulasi berlabel dan terbatas, bukan peringkat lengkap; konteks BPS dan PDB Tiongkok belum tersedia. Tes otomatis: 25 file / 92 tes lulus; build development dan production pada salinan terisolasi berhasil, dan marker fixture W12 tidak ditemukan pada JS/JSON produksi. Server preview terisolasi berhasil menyediakan export dan fixture W12. Browser standalone dan shell tidak tersedia untuk pemeriksaan visual dan keyboard, sehingga kedua status tetap terbuka. Integrasi sumber dan ukuran grid akhir belum diverifikasi.

**Pemeriksaan fixture produksi lanjutan:** build production pada salinan terisolasi, tanpa server preview yang bersaing, tidak menemukan marker fixture W01/W02/W03/W06/W07/W08 pada JS/JSON; `remoteEntry.json` menunjuk WebComponent production bernama hash. Pada workspace asal, `remoteEntry.json` yang teramati menunjuk entry preview dan server preview masih berjalan. Ini mendukung dugaan artefak preview menimpa output bersama, tetapi tidak membuktikan penyebab pasti temuan sebelumnya. Gate akses browser, visual dan rilis tetap terbuka.

W02/W03 pernah diuji pada browser lokal sebelum redesign W01–W06. Status visual dan interaksi keduanya dibuka kembali sampai perubahan terbaru diuji; ini tidak mengubah status integrasi data atau kesiapan rilis.

**Redesign W01–W12 dalam verifikasi:** kartu KPI, hierarki, pilihan seri, grafik dan warna diperbarui; tabel W09 tersedia pada rincian. W01 dirapikan kembali dengan kartu lebih ringkas dan modal detail berikon; Vitest 25 file / 92 tes dan build development terisolasi lulus. Rekomendasi ukuran grid belum diukur pada shell. Atas arahan pengguna untuk presentasi, label data contoh disembunyikan di preview dan keterbatasan data perlu disampaikan secara lisan; data tetap fiktif, belum terintegrasi, dan tidak boleh dianggap data aktual. W12 tetap menampilkan batas cakupan. Browser mandiri dan shell belum tersedia untuk verifikasi visual dan keyboard; semua status terkait tetap terbuka. State, nilai fixture dan integrasi data tetap seperti sebelumnya.

Kartu W01 mengisi sisa tinggi widget secara merata. Di bawah tinggi kartu 100 px, nama dan periode digabung; mulai 100 px, periode tampil pada baris tersendiri. Teks panjang dipersingkat pada kartu dan tetap tersedia pada modal. Tidak ada scrollbar widget; tinggi shell yang terlalu kecil tetap dapat memotong konten dan perlu ditangani pada shell. Batas dan tampilan masih memerlukan verifikasi visual.

W03 Inflasi dan W04 Moneter menggunakan KPI yang dipadatkan dan modal rincian berikon. Rincian mengikuti filter periode dan seri aktif; tes unit memeriksa pembukaan, penutupan, fokus serta batas Tab. Regresi Vitest: 25 file / 94 tes lulus; build development terisolasi lulus. Rekomendasi awal shell 24 kolom: W03 12 × 6 dan W04 12 × 7, belum diukur di shell. Verifikasi visual dan keyboard pada browser mandiri maupun shell masih terbuka.

Kontrol pilihan seri dan periode pada widget makro memakai latar pilihan KEU-UI tanpa teks status yang terlihat; status tetap tersedia bagi pembaca layar. Vitest 25 file / 94 tes dan build development terisolasi lulus. Pemeriksaan visual dan pembaca layar masih terbuka.

</details>

## 2. Pola teknis dan gate bersama

**Repository aktual.** Angular 21 + Native Federation; elemen partial didaftarkan di `src/app/core/remote-entry/partial-elements.ts`, diekspor melalui `remote-entry.element.ts` dan `index.ts`, dideskripsikan di `embed.config.mjs`, dan descriptor `public/embed-descriptor.json` dihasilkan oleh workflow `ng-weld emit`; periksa apakah `src/styles.scss` memerlukan selector wrapper baru. Pastikan lokasi dan proses emit tetap sesuai konfigurasi aktual pada saat implementasi. Setiap jenis partial membuat Angular application/injector sendiri: `providedIn: 'root'` tidak menjamin cache berbagi antarwidget. Jangan membuat global store hanya untuk deduplikasi.

**Reuse.** `@danarakca/keu-ui`, token `src/styles/_tokens.scss`, modal dan pola fokus existing; `berita` untuk fetch/AbortController/cleanup dan `kehadiran` untuk HttpClient/takeUntilDestroyed; format angka lokal dan tabel existing jika sesuai. `postur-apbn` hanya referensi baca, tidak dimodifikasi. Partial element menyediakan HttpClient sendiri; interceptor app utama menangani Bearer/401 dan tidak boleh disalin untuk provider eksternal.

**Sumber & state.** Per provider yang benar-benar siap, gunakan adapter kecil di area `src/app/features/partial/makroekonomi/` hanya jika dipakai; reuse definisi seri/perhitungan W01 dan detail tanpa menganggap shared memory. Observasi mempertahankan angka numerik, unit, periode, source/series, tanggal publikasi bila ada, status aktual/estimasi/proyeksi dan vintage bila tersedia. Parser memvalidasi batas kepercayaan; nilai tidak tersedia = null/gap, bukan nol. Jangan menghitung perubahan tanpa basis dan periode yang sepadan. `stale` hanya untuk nilai valid yang masih ada dan menurut kebijakan yang disetujui; jangan menebak TTL atau mengaktifkan polling global.

**UI bersama untuk semua Wxx.** Header dan hierarki KPI → periode/satuan/sumber → perubahan → detail; format `id-ID` di tampilan. Filter hanya pilihan sah; visualisasi memiliki ringkasan teks/tabel yang dapat diakses, label, fokus keyboard terlihat dan interaksi modal sesuai keu-ui. Gunakan ukuran aktual wadah, reflow tanpa tumpang tindih; kebutuhan minimum/overflow shell dicatat, bukan dipaksa. State `loading`, `ready`, `partial`, `empty`, `error` dengan retry terkontrol, `unavailable`, dan `stale` harus berbeda. Data seri valid tetap muncul saat seri lain gagal; data contoh saat ini dibundel untuk presentasi; sebelum rilis data aktual, pastikan data contoh tidak disalahartikan sebagai data resmi. Jangan memberi makna baik/buruk otomatis berdasarkan warna.

**Grafik.** Chart.js 4.5.1 telah disetujui dan digunakan dengan import modular; keu-ui digunakan untuk kontrol dan modal. Grafik serta interaksi prototipe telah diverifikasi pengguna. Audit aksesibilitas menyeluruh dan integrasi sumber tetap merupakan gate tersendiri.

### 2.1 Hasil analisis design system dan grid

- `@danarakca/keu-ui` versi terpasang diekspor sebagai tombol, modal, tabel, tab, card, icon, input/select/dropdown, alert/chip/badge, progress spinner/bar/circle dan tooltip; deklarasi yang diperiksa hanya memiliki `KeuOrgChartComponent` untuk struktur organisasi, bukan chart data time-series. Gunakan komponen ini sesuai API aktual, bukan menambah UI library kedua.
- Token di `src/styles/_tokens.scss` dan pola kartu/widget existing menjadi dasar; warna harus disertai label/ikon, angka `id-ID`, dan sumber serta periode. Gunakan modal keu-ui untuk detail; fokus awal, trap, Escape dan pengembalian fokus wajib diuji, tidak diasumsikan dari nama komponen.
- `embed.config.mjs` memuat nama/tag dan deskripsi, **bukan ukuran grid atau breakpoint**. `src/styles.scss` mengatur wrapper/ukuran host, sedangkan kode dan konfigurasi grid shell tidak berada di repo. Bukti capture pengguna menunjukkan tinggi grid dapat terlalu kecil di ponsel; tidak dapat mengukur piksel-per-grid, ukuran minimum, perilaku drag atau breakpoint shell dari repository ini.
- Pada ruang tersedia gunakan reflow berdasarkan ukuran wadah: KPI ke beberapa kolom/baris, tabel/detail pada modal, grafik mengikuti kontainer; ketika wadah tidak cukup, tampilan tidak boleh memalsukan data atau menutupi kontrol. Tetapkan ukuran grid minimum Wxx bersama tim platform setelah pengukuran shell; jangan mengasumsikan satu ukuran tertentu atau memaksa parent shell. Fokus/keyboard, label filter, target sentuh dan fallback teks/tabel tetap wajib.
- `loading`: spinner atau pola existing dengan label; `empty`: seri valid tanpa observasi; `unavailable`: sumber/izin belum siap; `error`: permintaan gagal dan retry yang sesuai; `partial`: seri valid tetap tampil dengan label bagian gagal; `stale`: data valid terakhir beserta periode dan penanda hanya setelah policy disepakati. Jangan pakai nol sebagai pengganti atau stale saat tidak ada nilai sebelumnya.

### 2.2 Kebutuhan visualisasi per widget

| Widget | Kebutuhan grafik dan interaksi | Minimum semantik |
| --- | --- | --- |
| W01 | Enam KPI; sparkline opsional jika histori valid; detail per indikator. | Periode setiap KPI independen; gagal parsial. |
| W02 | Line pertumbuhan triwulan; bar komponen; filter periode. | YoY/QoQ/kontribusi/unit tidak tercampur. |
| W03 | Line inflasi bulanan; filter periode; MoM bila ada. | Gap dan deflasi benar; label YoY/MoM. |
| W04 | Line kurs; stepped line BI-Rate; tab/filter likuiditas. | Kalender kurs dan tanggal keputusan berbeda. |
| W05 | Grouped bar ekspor/impor; line neraca; filter/detail mitra/HS bila valid. | FOB/CIF, unit dan periode konsisten. |
| W06 | Line per benchmark; pilih komoditas dan periode. | Benchmark/unit terpisah, bukan ICP. |
| W07 | Line/tren yield, pasar dan kepemilikan; filter periode. | % yield dan bps spread berbeda. |
| W08 | Dua tren terpisah kemiskinan/TPT; filter periode. | Periode survei dan definisi jelas. |
| W09 | Tabel negara dan line/perbandingan seri; filter negara/tahun. | Aktual/proyeksi/vintage dan tahun sebanding. |
| W10 | Tren per seri dan line spread yield; filter periode. | CPI indeks dan FEDFUNDS effective diberi label. |
| W11 | Grafik tren per indikator/seri; filter; konteks BIS terpisah. | Cakupan/definisi/unit jelas. |
| W12 | Line indeks volume global; bar ranking mitra/HS; filter periode/arus/HS. | Preview tidak dipakai sebagai ranking lengkap. |

### 2.3 Perbandingan library grafik — rekomendasi untuk disetujui

Pengukuran kasar berikut dibuat 30 November 2026 dengan mengunduh tarball versi yang disebut dari registry npm resmi **ke memori saja**, mengambil satu file distribusi dan menghitung `gzip -9`. Angka adalah ukuran file distribusi penuh, bukan delta hasil build Angular/Native Federation atau tree-shaking; CSS, date adapter, wrapper, aksesibilitas, kompresi server dan chunk sharing belum dihitung. Ukur delta build produksi dan beberapa instans pada P01 setelah persetujuan; tidak menginstal apa pun pada tahap ini.

| Aspek | Chart.js 4.5.1 — rekomendasi | Apache ECharts 6.0.0 | uPlot 1.6.32 |
| --- | --- | --- | --- |
| Kebutuhan W01–W12 | Line/step/bar/grouped, kategori dan mixed memenuhi grafik PRD; grafik khusus lanjutan butuh evaluasi | Line/step/bar/grouped dan fitur kompleks luas; lebih banyak dari kebutuhan awal | Line/step dan bar tersedia; pengelompokan/ranking serta UX interaksi perlu lebih banyak konfigurasi/pembuktian |
| Distribusi yang diukur | `dist/chart.umd.js`: 208.518 B, gzip 70.811 B | `dist/echarts.min.js`: 1.117.939 B, gzip 363.493 B | `dist/uPlot.iife.min.js`: 51.081 B, gzip 22.087 B; CSS terpisah |
| Lisensi package | MIT | Apache-2.0 | MIT |
| Angular MFE | JS independen framework, integrasi instance Angular memungkinkan; Native Federation/build aktual belum diuji | Sama; import modular/renderer wajib dipilih; federation belum diuji | Sama; kontrol siklus instance/ukuran manual; federation belum diuji |
| Styling/responsif | Opsi warna/font/sumbu; parent menentukan ukuran; dapat dipetakan ke token | Tema/opsi luas, canvas/SVG dan resize perlu koordinasi kontainer | Canvas/opsi sumbu; kontrol ukuran eksplisit; token/pengukuran dilakukan aplikasi |
| Aksesibilitas | Canvas tidak terbaca screen reader secara otomatis; perlu teks, label, tabel dan kontrol keyboard sendiri | ARIA/deskripsi dan pola tersedia tetapi perlu diaktifkan; tetap perlu tabel, keyboard dan uji | Canvas; perlu fallback tabel/teks dan kontrol keyboard sendiri |
| Maintenance | Rendah–menengah untuk kebutuhan PRD; pakai integrasi langsung tanpa wrapper tambahan jika memadai | Menengah; API lebih luas dan modularisasi lebih rumit | Ringan untuk time-series, tetapi perbandingan kategori dan aksesibilitas butuh kerja tambahan |

**Keputusan: Chart.js 4.5.1** telah disetujui dan dipasang, dengan import modular seperlunya, bukan UMD penuh dan tanpa wrapper Angular tambahan. Alasannya: grafik yang dibutuhkan PRD cukup line/step/bar, lisensi MIT dan permukaan API lebih sederhana dibanding ECharts; uPlot lebih kecil tetapi implementasi bar kategori/ranking perlu pembuktian lebih. [Chart.js: integrasi dan tree-shaking](https://www.chartjs.org/docs/latest/getting-started/integration.html), [grafik line](https://www.chartjs.org/docs/latest/charts/line.html), [responsif](https://www.chartjs.org/docs/latest/configuration/responsive.html). [ECharts mendukung import modular](https://echarts.apache.org/handbook/en/basics/import/) dan [ARIA opt-in](https://echarts.apache.org/handbook/en/best-practices/aria/); [uPlot](https://github.com/leeoniya/uPlot) mendokumentasikan canvas, time series dan bar. Tidak ada alternatif yang otomatis menyelesaikan aksesibilitas: [Chart.js menyatakan canvas tidak terbaca screen reader secara default](https://www.chartjs.org/docs/latest/general/accessibility.html). POC menyediakan daftar data alternatif dan kontrol filter keyboard; uji screen reader serta visual shell masih diperlukan.

### 2.4 POC setelah review P00

> Catatan historis: bagian P01-A di bawah menggambarkan keputusan saat POC, sebelum commit `5e9f5df` mengaktifkan fixture pada build production. Status terkini dan bukti verifikasi pengguna berada di bagian 1.

- **P01-A, independen sumber:** W03 + fixture test/dev terisolasi, KPI dan line/gap sebagai bentuk yang mewakili banyak widget. Gunakan keu-ui dan Chart.js yang telah disetujui. Fixture tidak boleh diimport atau dibundel pada jalur produksi; UI sumber yang belum siap menampilkan unavailable.
- **P01-B, setelah gate:** E09/W09 untuk GDP China tahunan sebagai kandidat pertama karena ada hasil JSON terminal, tanpa key dan header ACAO `*`. Kelayakan masih terhalang CSP shell dan hak/tes browser; jika E01/BPS lolos lebih dulu, prioritaskan W03/BPS. Pisahkan bukti terminal dari browser dan status integrasi. Kedua jalur baru dikerjakan setelah hasil P00 ini direview.

**Gate sumber per seri.** Catat dataset/ID, definisi, dimensi, periodisasi/unit, sampel respons sanitasi, pagination/limit, lisensi dan atribusi; uji HTTP, redirect, autentikasi, CORS, CSP serta respons terbaca dari origin shell sebenarnya. `Ready` hanya jika semua lolos. Tidak menyimpan fixture berisi key, data pribadi atau respons yang penggunaannya dilarang. `Integrated` hanya setelah adapter dan uji browser aktual lulus. Gate yang belum lolos dicatat sebagai blocker dalam `ENDPOINT_VALIDATION_REPORT.md`.

## 3. Tahapan dan task

> Catatan historis: hasil dan syarat fixture terisolasi pada uraian P01/P02 di bawah mencerminkan tahap saat ditulis. Kondisi saat ini, termasuk fixture pada build dan status UI/interaksi, mengikuti bagian 1. Task integrasi data dan release tetap terbuka.

Setiap task di bawah menggunakan pola UI, state, keamanan dan DoD bersama pada §2 dan §5. Nama folder merupakan **usulan**, konfirmasi konvensi existing sebelum membuat file. Setiap widget memiliki component/template/style/spec secukupnya; jangan membuat lapisan atau file kosong yang tidak dipakai.

### P00 — Finalisasi discovery dan keputusan sumber

- [ ] **P00-T01 — Validasi akses dan data.** Tujuan: menaikkan status sumber hanya berdasarkan bukti. Prasyarat: akses sementara aman untuk BPS dan shell tersedia; dependency: pemilik data/platform. Endpoint: E01–E21 dalam report. Langkah: uji katalog/seri, metadata, CORS/CSP, lisensi/rate limit; perbarui report dan fixtures sanitasi hanya untuk seri yang terverifikasi. File: `ENDPOINT_VALIDATION_REPORT.md`; fixture test hanya bila penggunaannya diizinkan. AC/DoD: setiap gate memiliki bukti/tanggal/lingkungan atau blocker pemilik; key tidak tercatat. Risiko: CSP demo dan secret menghalangi integrasi walau request lokal berhasil.
- [ ] **P00-T02 — Sepakati tampilan dan grafik.** Prasyarat: PRD dan dimensi shell tersedia; dependency: pemilik produk/desain dan keu-ui. Langkah: uji kelayakan grafik, fallback aksesibel, breakpoint/minimum wadah, rentang histori, default filter dan stale policy; catat keputusan di dokumen ini. AC: tidak ada dependency tambahan tanpa review; bila tidak disepakati, task chart terkait tetap terbuka. Risiko: tinggi grid shell memotong widget; perbaikannya di luar scope.

### P01 — Fondasi dan proof of concept

**Hasil implementasi P01-A:** W03 terdaftar sebagai prototipe melalui `remote-oa-catalogue-inflasi-element`. Preview development memuat simulasi otomatis; build normal memulai `unavailable` tanpa endpoint dan tanpa import fixture. Prototipe menampilkan KPI YoY/MoM, perubahan dalam poin persentase, grafik, filter 6/12 bulan, rincian YoY/MoM, sumber/periode dan state. Model lokal memformat persen Indonesia dan mengisi gap bulanan dengan null. Chart dibuat per instance dan dihancurkan pada perubahan view/unmount. Komponen ini dan model hanya kandidat reuse setelah kebutuhan widget berikutnya terbukti.

- Baseline: 13 file / 49 tes lulus, build development dan production berhasil. Sesudah preview: 14 file / 53 tes lulus; build preview/production dan `tsc --noEmit -p tsconfig.app.json` berhasil. Lint tidak dijalankan karena tidak ada script/target lint terdefinisi. Peringatan metadata `@softarc/native-federation-runtime` muncul pada baseline dan build sesudahnya.
- Playwright Edge headless mandiri memeriksa preview otomatis, grafik, rincian dan filter dengan Space; state loading/empty/error/unavailable/partial/stale diuji pada iterasi P01-A. Pada widget 300 × 480 px lebar/tinggi konten tidak overflow. Screenshot terbaru di `tmp/w03-preview-desktop.png` dan `tmp/w03-preview-mobile.png`. Shell ICS dengan preview, pembaca layar, zoom teks dan beragam ukuran grid shell belum diverifikasi.
- Build production bersih tanpa server watch bersamaan dan dengan `W03_DEV_PREVIEW=1`: marker fixture tidak ditemukan pada JS/JSON; pengujian browser production tetap menampilkan unavailable. Pemeriksaan marker melengkapi, bukan menggantikan, pemeriksaan dependency: widget tidak mengimpor file fixture, sedangkan spec dan entry preview development mengimpornya. Tidak ada fallback contoh pada produksi.
- Pengukuran build production terhadap arsip HEAD awal dengan dependency environment yang sama: remote `WebComponent` baseline 2.016.116 byte / gzip-9 433.488 byte; sesudah W03 2.179.633 byte / gzip-9 491.026 byte; selisih **163.517 byte raw / 57.538 byte gzip**, mencakup Chart.js dan W03, bukan Chart.js saja. Initial app bundle 254,94 → 255,27 kB raw. Shell/caching dan transfer aktual belum diukur.

Untuk pengujian shell jalankan `pnpm start` pada port yang dikonfigurasi; bila port sedang dipakai, pilih `pnpm start --port 4210` dan sesuaikan URL remote di shell. Entry yang digunakan untuk start dan build memuat fixture prototipe otomatis. Integrasi API aktual tetap menunggu gate sumber; lihat bagian 1.


- [ ] **P01-A — Foundation dan UI W03.** Prasyarat: Chart.js disetujui; tidak bergantung pada P00-T01 maupun endpoint produksi. AC: KPI YoY/MoM, grafik, filter, metadata dan seluruh state berfungsi pada fixture terisolasi; build produksi unavailable tanpa fixture, lifecycle/multi-instance aman, tes dan build sesuai lingkungan. DoD: kode, registry POC, test dan hasil visual/bundle dilaporkan; checklist UI completed ditandai hanya dengan bukti yang mencukupi.
- [ ] **P01-B — Integrasi data aktual.** Prasyarat: P01-A dan seluruh gate sumber termasuk keamanan, CORS/CSP, lisensi dan akses shell. AC: respons nyata dipetakan dan provenance valid, tanpa secret pada MFE. DoD: integration/browser test lulus dan tracker data integrated diperbarui; rilis hanya setelah seluruh gate produk terpenuhi. Tidak dimulai pada tahap ini.

- [ ] **P01-T01 — Model dan state W03 (P01-A).** Tanpa endpoint: model lokal, normalisasi, periode, unit, state dan test fixture; data aktual/adapter hanya pada P01-B. AC/DoD: data valid/null/invalid, negatif, periode dan perubahan diuji; fixture tidak aktif produksi; FR-02–06/09, AC-02–05/09/11.
- [ ] **P01-T02 — Registry dan komponen bersama yang terbukti perlu.** Prasyarat: P01-T01 untuk proof of concept; dependency: pola `partial-elements.ts`. File: registry/export/descriptor dan wrapper pada §2; shared component/style hanya jika dipakai lebih dari sekali. Langkah: tambahkan elemen unik secara aditif, uji mount/unmount dan lebih dari satu instans; gunakan pola modal, format, fokus dan state existing. AC/DoD: tidak ada tabrakan tag atau regresi, cleanup benar, tidak ada W13; FR-01/10, AC-01/08/10/13. Risiko: pengaturan grid host belum dikonfirmasi.

### P02 — Widget domestik P1, dikerjakan independen sesuai readiness

**Koreksi strategi berlaku untuk semua task P02–P04:** setiap prasyarat endpoint pada uraian task adalah gate **integrasi data aktual**, bukan prasyarat pembuatan prototype atau pengujian interaksi. Prototipe W01–W12 sudah diverifikasi pengguna dan memakai data contoh pada build saat ini. Status UI, interaksi, integrasi dan release dilacak terpisah.

**Hasil W02 untuk review:** elemen `remote-oa-catalogue-pertumbuhan-element` menyediakan KPI PDB riil YoY, tren triwulan, grafik batang pertumbuhan komponen pengeluaran YoY, filter 4/8 triwulan dan rincian yang dapat dibaca. Grafik batang bukan kontribusi pertumbuhan; periode komponen ditampilkan terpisah dari filter tren. Preview `pnpm start:preview` kini mengisi W02–W05 dengan simulasi berlabel; build normal menggunakan status unavailable. Pengujian unit memeriksa gap lintas tahun, angka negatif/tidak valid, filter, dua grafik, beberapa instans dan cleanup. Playwright browser mandiri memeriksa W02 dan W03 bersamaan, grafik, filter keyboard, rincian dan wadah 300 × 690 px tanpa overflow horizontal; capture `tmp/w02-preview-desktop.png` dan `tmp/w02-preview-mobile.png`. Pada pengujian W02: 15 file / 57 tes lulus, type-check dan build production berhasil; pencarian marker fixture W02 dan W03 pada JS/JSON production tidak menemukan kecocokan. Preview di shell, screen reader dan ukuran grid final belum diverifikasi; integrasi BPS tetap blocked.

- [ ] **P02-T01 — W02 Pertumbuhan Ekonomi Indonesia.** Objective: KPI PDB riil YoY, tren triwulan, bar komponen pengeluaran; filter histori dan detail. Prasyarat/dependency: P01 dan E01 katalog/seri BPS; E09 konteks tahunan opsional. File usulan: `.../makroekonomi/pertumbuhan/` dan registry §2. Langkah: petakan dimensi resmi, label dan periode; pisahkan seri tahunan WB. UI: grafik hanya saat histori memadai, summary tekstual dan state §2. AC/tes: W02-AC; periode terurut, YoY/QoQ/nilai/kontribusi tidak tertukar, komponen hilang tidak direka. DoD: tiga status tracker sesuai gate. Risiko: key browser dan seri BPS belum tervalidasi.
- [ ] **P02-T02 — W03 Inflasi Indonesia.** Prasyarat: P01, E01; E09 tahunan pendukung. File: `.../makroekonomi/inflasi/` + registry. Langkah/UI: KPI YoY bulanan, grafik dan filter; MoM hanya seri resmi, tahunan WB terpisah. AC/tes: W03-AC; deflasi valid, missing menjadi gap, label YoY/MoM benar, state §2. DoD: tes dan provenance lengkap; risiko E01/CSP dan key.
- [ ] **P02-T03 — W04 Moneter dan Nilai Tukar.** JISDOR, BI-Rate, dan cadangan devisa aktual sudah dikonfirmasi tampil di shell melalui API lokal. Verifikasi cakupan BI-Rate 12 bulan, lingkungan demo, serta gate keamanan dan hak penggunaan sebelum release; task keseluruhan tetap terbuka.
- [ ] **P02-T04 — W05 Perdagangan Indonesia.** Prasyarat: P01 dan E01, pendukung E04/E09/E21 independen. File: `.../makroekonomi/perdagangan-indonesia/` + registry. Langkah/UI: KPI ekspor/impor/neraca, grouped bar, tren dan detail BoP/devisa/rasio; filter mitra/HS hanya jika valid. AC/tes: W05-AC; tanda neraca, kesesuaian FOB/CIF/unit/periode, rasio terpisah, preview tidak diklaim lengkap. DoD: semua inti tervalidasi; risiko BPS key dan data Comtrade terbatas.
- [ ] **P02-T05 — W07 Pasar Keuangan dan SBN.** Prasyarat: P01; inti E06/E18, E12/E19/E20 sesuai feed/hak. File: `.../makroekonomi/pasar-sbn/` + registry. Langkah/UI: KPI/tren yield SBN 10Y, IHSG, kepemilikan asing, konteks utang dan spread UST bersyarat; filter periode. AC/tes: W07-AC; spread bps tanggal sepadan, yield %, tidak mencampur nilai saham/utang/yield, Postur APBN tidak berubah. DoD: hak data dan inti disetujui. Risiko lisensi/feed/CSP.

### P03 — Komoditas dan ringkasan lintas tema

- [ ] **P03-T01 — W06 Harga Komoditas Strategis.** Prasyarat: P01; E16/E17, benchmark gas pada baris 40 disepakati. File: `.../makroekonomi/komoditas/` + registry. Langkah/UI: enam KPI Brent/batu bara/CPO/nikel/emas/gas, pilih komoditas dan tren, label benchmark/unit/mata uang/frekuensi; parsing unduhan hanya jika akses, ukuran, lisensi dan format lolos gate. AC/tes: W06-AC; Brent bulanan bukan ICP/live, unit berbeda tidak digabung sembarang, gas tanpa seri valid unavailable. DoD: keenam seri inti tervalidasi. Risiko CSP, parsing file, key EIA.
- [ ] **P03-T02 — W01 Ringkasan Indikator Makroekonomi.** Prasyarat: P01; definisi P02/P03-T01 direuse, bukan syarat seluruh widget detail telah rilis. Endpoint E01/E02/E03/E06/E16. File: `.../makroekonomi/ringkasan/` + registry. Langkah/UI: grid enam KPI PDB YoY/inflasi YoY/BI-Rate/JISDOR/SBN 10Y/Brent, masing-masing periode/sumber/status dan perubahan valid; sparkline opsional; detail lokal jika navigasi silang host belum terbukti. AC/tes: W01-AC; satu gagal tidak memblokir yang lain, frekuensi tidak diganti, detail benar. DoD: keenam indikator inti lolos gate untuk rilis penuh. Risiko lintas injector/request ganda; jangan buat cache global asumtif.

### P04 — Widget P2 berdasarkan sumber yang siap

- [ ] **P04-T01 — W08 Ketenagakerjaan dan Kemiskinan.** Prasyarat: P01 dan E01; E09 pendukung. File: `.../makroekonomi/ketenagakerjaan-kemiskinan/` + registry. Langkah/UI: dua KPI dan tren terpisah, filter periode survei, konteks ILO berlabel. AC/tes: W08-AC; periode ditampilkan, ILO tidak menggantikan TPT BPS, failure independen. DoD: dua seri inti asli siap; risiko key/seri BPS.
- [ ] **P04-T02 — W09 Ekonomi Global dan Outlook.** Prasyarat: P01, inti E09; E10/E11/E14 untuk outlook/pendukung. File: `.../makroekonomi/ekonomi-global/` + registry. Langkah/UI: tabel negara dan grafik GDP growth, GDP nominal, inflasi, pengangguran, transaksi berjalan; filter negara/tahun; tandai aktual/proyeksi/vintage. AC/tes: W09-AC; definisi/tahun sebanding atau ditandai, missing bukan nol. DoD: data inti dan hak lolos; risiko CSP dan default negara belum diputuskan.
- [ ] **P04-T03 — W10 Moneter AS dan Pasar Global.** Prasyarat: P01 dan E12; E20 hanya bersyarat. File: `.../makroekonomi/moneter-as/` + registry. Langkah/UI: KPI/tren FEDFUNDS, DGS10/DGS2, CPIAUCSL, UNRATE dan spread, filter periode, DXY bila berlisensi. AC/tes: W10-AC; effective rate bukan target, CPI indeks SA bukan inflasi, spread pada tanggal cocok, missing marker jadi null. DoD: lima seri inti lolos; risiko CSP/key.
- [ ] **P04-T04 — W11 Stabilitas Sektor Keuangan.** Prasyarat: P01, inti E04/E07/E08; E15 konteks. File: `.../makroekonomi/stabilitas-keuangan/` + registry. Langkah/UI: KPI kredit/deposito/suku bunga, NPL/CAR/aset, penjaminan; grafik/filter/detail dengan satuan dan cakupan, BIS terpisah. AC/tes: W11-AC; BI/OJK tidak digabung tanpa kesetaraan, tanggal efektif/definisi jelas, BIS bukan data domestik. DoD: seluruh inti lolos; risiko data portal dan definisi.
- [ ] **P04-T05 — W12 Perdagangan Global dan Mitra Dagang.** Prasyarat: P01, inti E13/E21, konteks E01/E09. File: `.../makroekonomi/perdagangan-global/` + registry. Langkah/UI: line volume dunia, bar mitra/komoditas HS, filter periode/arus/klasifikasi; konteks BPS dan GDP China terpisah. AC/tes: W12-AC; volume bukan nilai nominal, preview tidak dipakai ranking lengkap, klasifikasi HS konsisten. DoD: inti dan cakupan disetujui; risiko CSP, dataset/limit Comtrade dan lisensi CPB.

### P05 — Hardening dan release

- [ ] **P05-T01 — Unit dan kontrak.** Prasyarat: task widget/adapter terkait. File: spec per widget/service. Tes: valid/null/invalid/negatif, unit/frekuensi, periode/vintage, QoQ/YoY, perubahan relatif/pp/bps dan basis nol; kontrak fixture sanitasi, pagination, missing, partial dan stale. AC/DoD: Wxx-AC dan AC-02–05/09/11/12 tertaut pada tes lulus; fixture hanya test/dev.
- [ ] **P05-T02 — Integrasi, lifecycle, keamanan dan aksesibilitas.** Prasyarat: P01 dan komponen terkait. Tes: HTTP/error 401/403/429, timeout/retry, cancellation saat unmount, beberapa instans, no token leak, filter/detail/modal, keyboard/fokus/kontras, teks alternatif grafik dan screen reader. AC/DoD: AC-04/06–09/13–14 terbukti, tidak ada request storm atau perubahan sesi.
- [ ] **P05-T03 — Browser, visual, performa dan regresi.** Prasyarat: shell tersedia dan seri yang akan diintegrasikan lolos gate. Tes standalone dan shell dicatat terpisah; desktop/tablet/ponsel dan perubahan ukuran, one/partial/no data, resize/unmount; ukuran bundle dan interaksi pada target host, tanpa ambang arbitrer; registry W01–W12, navigasi dan seluruh widget existing termasuk Postur APBN. Jalankan `pnpm exec vitest run` dan `pnpm exec ng build --configuration development`, serta lint/typecheck yang tersedia pada saat pengerjaan; catat baseline/failure. AC/DoD: AC-01/08/10/12–14; bukti visual dan sumber failure tersedia. Risiko ukuran shell di luar repo.
- [ ] **P05-T04 — Review dan release.** Prasyarat: P05-T01–T03 dan approval pemilik produk/data/keamanan. Langkah: isi tracker, bukti sumber dan lisensi, cara konfigurasi nonsecret, review diff/rollback aditif, rilis parsial hanya dengan persetujuan. AC/DoD: checklist §5 selesai; tidak menyatakan seluruh target selesai ketika indikator inti blocked.

## 4. Requirement traceability

| Requirement | Pekerjaan dan bukti |
| --- | --- |
| FR-01, FR-10; AC-01, AC-10, AC-13 | P01-T02, P05-T03: registry unik, lifecycle, regresi, tidak ada W13/BE/shell. |
| FR-02, FR-03, FR-09; AC-02, AC-03, AC-05 | P00-T01, P01-T01, P05-T01: metadata, frekuensi, unit, gap, provenance, vintage. |
| FR-04; AC-05 | P01-T01 dan task Wxx: perhitungan hanya pada seri sepadan, pp/bps/% benar, basis nol → `—`. |
| FR-05, FR-06; AC-04, AC-09, AC-11 | P01-T01, P05-T01/T02: state berbeda, partial failure, retry terbatas, unavailable jujur, stale disetujui. |
| FR-07; AC-06 | Task P02–P04 dan P05-T02: filter/detail yang disebut dalam Wxx-FR dengan data yang sah. |
| FR-08; AC-07, AC-14 | P00-T01, P05-T02/T03: akses browser shell, CORS/CSP, hak dan secret. |
| AC-08, AC-12 | P00-T02, seluruh task Wxx, P05-T02/T03: responsivitas, aksesibilitas dan seluruh Wxx-AC. |

Untuk kebutuhan yang tidak diulang dalam ringkasan task, teks Wxx-FR/Wxx-AC pada PRD tetap mengikat. Peta endpoint dan nomor baris worksheet untuk masing-masing widget ada dalam §5 report; perbedaan yang ditemukan harus diselesaikan sebelum seri dinyatakan siap.

## 5. Release readiness / Definition of Done

- [ ] Tepat 12 elemen W01–W12 terdaftar aditif; W13 tidak dibuat dan Postur APBN tidak diubah.
- [ ] Seluruh indikator inti setiap widget memakai data asli dengan metadata, definisi, periode dan satuan valid; tidak ada placeholder produksi yang menyamar sebagai data nyata.
- [ ] Setiap sumber yang dipakai memiliki bukti browser shell untuk status HTTP, redirect, CORS/CSP, auth, rate limit, hak dan atribusi; token/key tidak bocor.
- [ ] Seluruh FR-01–10, AC-01–14 dan W01–W12-AC memiliki bukti test dan review; filter, fokus, state, responsiveness, lifecycle, performa dan regresi diuji.
- [ ] Build dan tes yang tersedia lulus atau kegagalan baseline didokumentasikan beserta analisis regresi. Ukuran minimum shell yang belum terpenuhi dilaporkan ke tim platform.
- [ ] UI completed, data integrated dan release ready diperbarui terpisah; blocker diberi pemilik. Rilis parsial hanya dengan persetujuan pemilik produk.
- [ ] Dokumentasi sumber, konfigurasi nonsecret, onboarding, hasil pengujian, lisensi dan rollback aditif tersedia; tidak ada backend/proxy/infrastruktur tambahan.
