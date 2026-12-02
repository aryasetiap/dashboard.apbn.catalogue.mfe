# Endpoint Validation Report — 12 Widget Makroekonomi MFE

Tanggal pemeriksaan: 30 November 2026 (Asia/Jakarta). Status dokumen: **discovery awal; bukan persetujuan integrasi produksi**. Acuan: `PRD_Penambahan_12_Widget_Makroekonomi_Core_APBN_MFE_Only.md`, `AUDIT_TAHAP_0_WIDGET_MAKROEKONOMI_MFE_ONLY.md`, workbook asli dan kondisi repository. Rencana lanjutan: `IMPLEMENTATION_PLAN.md`.
## Pembaruan validasi BI — 2 Desember 2026

API lokal berhasil membaca seri JISDOR 12 bulan dari operasi XML `getSubKursJisdor3` serta tanggal/nilai BI-Rate dari tabel HTML resmi, tanpa cookie browser. Contoh observasi terbaru yang teruji: JISDOR 1 Desember 2026 Rp18.392/USD dan BI-Rate 18 November 2026 6,00%. Endpoint cadangan devisa masih belum terpetakan secara terstruktur. Pengujian melalui browser shell belum dilakukan; terminal/API sukses tidak membuktikan akses shell, hak redistribusi, atau status release.

Pada 2 Desember 2026 pengujian ulang proses API kembali membaca JISDOR dan BI-Rate, sementara permintaan ke `https://www.bi.go.id/id/statistik/indikator/indikator-moneter.aspx` mengalami connection reset dari lingkungan ini. Halaman tersebut merupakan kandidat sumber cadangan devisa (juta USD), tetapi struktur respons yang diterima proses API, akses yang konsisten, serta hak penggunaan belum tervalidasi. Parser percobaan tidak digunakan; tindak lanjut adalah memeriksa kontrak data yang dapat diakses dari jaringan API dan menghubungi pemilik sumber bila akses tetap ditolak. Cakupan penuh 12 bulan BI-Rate juga masih perlu dibuktikan.

Tindak lanjut 2 Desember 2026: halaman ringkasan `https://www.bi.go.id/id/statistik/indikator/default.aspx` dapat dibaca proses API tanpa cookie dan menyajikan cadangan devisa 146.765 juta USD pada 30 Oktober 2026. Parser mengubahnya menjadi 146,765 miliar USD; pengujian respons aktual dan kegagalan parsial lulus. Hak penggunaan dan pengujian endpoint terautentikasi hingga shell masih perlu diverifikasi. BI-Rate mengembalikan 10 observasi dari 17 Maret hingga 18 November 2026, belum mencakup 12 bulan penuh.

Konfirmasi pengguna 2 Desember 2026: ketiga indikator inti W04, termasuk cadangan devisa, sudah tampil di shell melalui API lokal. Ini membuktikan integrasi lokal; akses lingkungan demo, hak penggunaan, dan cakupan riwayat penuh tetap perlu ditindaklanjuti.

**Discovery W05, 2 Desember 2026 (proses lokal):** BPS WebAPI domain `0000`, subject `8` Ekspor-Impor. Katalog dan data `var=196` Nilai Ekspor, `497` Nilai Impor, dan `498` Nilai Neraca Perdagangan mengembalikan `status=OK`, `data-availability=available`, unit juta USD. Ketiganya memakai `vervar=9999` Indonesia, `turvar=0`, dan bulan `turtahun=1..12`; ID `13` tahunan tidak boleh dipetakan sebagai bulan. Metadata `tahun` menunjukkan `th=125` tahun 2025 dan `126` tahun 2026. Key `datacontent` yang teramati mengikuti `9999 + var + 0 + th + bulan`; contoh `999949801261` = 954,3 juta USD pada Januari 2026. Request: `https://webapi.bps.go.id/v1/api/list/model/data/domain/0000/var/{VAR_ID}/th/{PERIOD_ID}/key/{API_KEY}`. Metadata BPS menyebut ekspor FOB dan impor CIF. Seluruh 22 bulan Januari 2025–Oktober 2026 tersedia; pada seluruhnya seri neraca resmi sama dengan ekspor dikurangi impor pada presisi yang dikembalikan. Oktober 2026: ekspor 27.834,4, impor 26.182,0, neraca +1.652,4 juta USD; Mei 2026: 23.203,5, 24.813,7, dan −1.610,2 juta USD. Nilai Agustus 2026 sesuai pembulatan publikasi resmi BPS. Data dapat direvisi; gunakan metadata dan periode terakhir dengan nilai, bukan asumsi tahun/ID atau bulan masa depan.

**W05 pendukung:** `var=2364` BPS, sumber BI, `vervar=1` Transaksi Berjalan, `turvar=0`, `turtahun=213..216` Triwulan I–IV, unit juta USD. Respons 2026 berstatus sementara/sangat sementara: Triwulan III −2.021,75 juta USD, sebanding dengan pembulatan −2,0 miliar USD pada laporan BI. Indikator tahunan World Bank `https://api.worldbank.org/v2/country/IDN/indicator/BN.CAB.XOKA.GD.ZS?format=json&per_page=10` merespons HTTP 200 JSON dari proses lokal; 2025 −0,0866434374916221% PDB, terakhir diperbarui 11 November 2026. Ini seri tahunan terpisah dari transaksi berjalan triwulanan. Cadangan devisa tersedia melalui layanan BI W04. Kelayakan reuse service, isolasi kegagalan, hak penggunaan, akses API demo dan alur shell W05 masih harus diuji saat integrasi. Tidak ada key yang dicatat. Sumber: `https://www.bps.go.id/id/pressrelease/2026/10/01/2621/ekspor-dan-impor-indonesia-agustus-2026-masing-masing-tercatat-usd-26-61-miliar-dan-usd-23-06-miliar.html` dan `https://www.bi.go.id/id/publikasi/laporan/Documents/NPI_Tw-III_2026.pdf`.

**W05 implementasi:** pengujian langsung service API berhasil mengembalikan Oktober 2026 ekspor 27,8344, impor 26,182, neraca 1,6524 miliar USD; cadangan devisa 146,765 miliar USD per 30 Oktober 2026; transaksi berjalan −2,02175 miliar USD Triwulan III 2026; dan rasio tahunan 2025 −0,0866434374916221% PDB. Uji fallback neraca, kegagalan parsial dan cache lulus. Pengujian shell dengan API lokal, deployment demo dan hak penggunaan tetap terbuka.

**Konfirmasi W05:** pengguna menyatakan data aktual sudah tampil di shell melalui API lokal. Deployment demo dan hak penggunaan tetap memerlukan verifikasi; ini bukan bukti release ready.


## Pembaruan status prototipe — 1 Desember 2026

Pengguna melaporkan telah memverifikasi tampilan dan interaksi W01–W12, termasuk keyboard. Ini bukan pengujian endpoint atau bukti integrasi data. Build saat ini membundel data contoh untuk presentasi sesuai commit `5e9f5df`; tidak ada sumber aktual yang menjadi **Integrated** karena perubahan tersebut. Blocker CSP, keamanan, lisensi dan endpoint di bawah tetap berlaku. Rincian tracker ada di `IMPLEMENTATION_PLAN.md` bagian 1.

## Bukti aktual dari pengguna — shell ICS

Pengguna melaporkan telah menguji langsung pada shell ICS: W03 berhasil terdaftar dan tampil dalam state unavailable. Fetch World Bank `api.worldbank.org` melalui DevTools **diblokir CSP**; `connect-src` pada shell yang diuji mengizinkan `*.kemenkeu.go.id` dan `*.go.id`, tetapi tidak `api.worldbank.org`. Ini adalah bukti pengujian shell yang dilaporkan pengguna, bukan hasil yang direproduksi agent pada sesi ini; tanggal/konfigurasi dan pesan lengkap browser belum dicatat. Hasil tersebut menegaskan **E09 blocked oleh CSP pada shell yang diuji**, terlepas dari keberhasilan terminal. CORS, hak data dan environment lain tetap perlu diverifikasi terpisah. Tim platform/pemilik kebijakan perlu meninjau akses; proyek MFE ini tidak mengubah atau melewati CSP.

## 1. Metode, cakupan, dan keterbatasan

- Workbook yang ditemukan bernama `Daftar_Endpoint_Data_Makroekonomi_Core_APBN.xlsx`, bukan nama dengan akhiran `(1)` pada PRD. Seluruh dua sheet dibaca: **Daftar Endpoint**, 46 baris sumber (2–47), dan **Panduan Integrasi**, sembilan baris panduan (2–10).
- Tidak ada kode aplikasi, backend, shell, kebijakan keamanan, konfigurasi registry atau dependency yang diubah. E05 dan baris 15 terkait Postur APBN/W13 di luar scope, tetapi tetap dicatat untuk rekonsiliasi workbook. Tidak ada W13 baru.
- Pengujian terminal menggunakan HTTP GET tanpa kredensial, dengan `Origin: http://localhost:4204`, timeout 18 detik dan mengikuti redirect. Ini bukan tes CORS browser: header yang diterima bukan bukti JavaScript dapat membaca respons. Pengujian shell E09 kemudian dilaporkan pengguna seperti di atas; pengujian browser shell untuk sumber lain tetap **Unverified**.
- Key BPS yang diberikan pengguna **belum diuji**: belum tersedia kanal eksekusi sementara yang tidak merekam nilainya. Nilai, format, validitas, VAR_ID, PERIOD_ID dan respons data BPS tidak disimpulkan. Key FRED/EIA juga tidak digunakan. Jangan menyalin key ke command history, log, URL yang dipublikasikan, fixture atau dokumen. Uji dengan secret-injection sementara yang disetujui, tanpa merekam request URL atau error; jangan membuat mekanisme penyimpanan di repo.
- Keterangan frekuensi di bawah adalah ekspektasi dari workbook, bukan verifikasi seri aktual. Lisensi, redistribusi, quota, dan stale policy tetap **Unverified** kecuali dinyatakan lain. Akses uji tidak otomatis memberi hak penggunaan produksi.
- Audit sebelumnya memeriksa header CSP demo secara unauthenticated: `connect-src` mencakup `*.go.id`/`*.kemenkeu.go.id` dan localhost tetapi tidak mencakup host eksternal yang terdaftar. Ini bukti terbatas pada halaman/waktu itu, bukan pembuktian fetch pada shell terautentikasi. Perubahan CSP, CORS, proxy atau shell bukan scope. Jangan mengirim token shell ke provider publik.

### Arti status

**Ready**: seri, data, akses browser shell, keamanan, hak dan kontrak telah lolos. **Partially Ready**: sebagian bukti tersedia, tetapi satu atau lebih gate belum lolos. **Blocked**: ada hambatan nyata terhadap integrasi berdasarkan bukti tersedia. **Unverified**: bukti belum cukup untuk menyatakan berhasil atau gagal. **Integrated**: implementasi widget aktual terhubung dan teruji. Tidak ada sumber yang dinyatakan Ready atau Integrated dalam pemeriksaan ini. Status berikut berlaku untuk integrasi langsung MFE pada shell demo yang diamati; lingkungan lain harus diuji ulang.

## 2. Hasil pengujian aktual

### Pembaruan P00 — 30 November 2026

Pengujian berikut dilakukan dari terminal tanpa key dengan `Origin: http://localhost:4204`; hasil ini **tidak** membuktikan fetch browser. Percobaan World Bank semula timeout, namun pada percobaan lanjutan yang memiliki tujuan memeriksa schema dan histori berhasil. Seluruh request ini mengikuti redirect dan mengirim `Accept: application/json`; angka di bawah hanyalah contoh observasi sumber, bukan data pada widget.

| Endpoint | Hasil terminal terbaru dan bukti sanitasi | Gate yang belum selesai |
| --- | --- | --- |
| [World Bank GDP China](https://api.worldbank.org/v2/country/CHN/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=100) | HTTP 200, `application/json;charset=utf-8`, ACAO `*`, tanpa redirect. Array dua elemen; metadata `{page:1,pages:1,per_page:100,total:66,sourceid:"2",lastupdated:"2026-11-11"}`. Contoh observasi: `{indicator:{id:"NY.GDP.MKTP.KD.ZG",value:"GDP growth (annual %)"},countryiso3code:"CHN",date:"2025",value:4.95994886240992,unit:"",obs_status:"",decimal:1}`. | Indikator tahunan ini **pendukung** W02/W09/W12, bukan seri triwulan BPS. CSP demo sebelumnya tidak mengizinkan host, browser shell, hak, pagination seri lain belum diverifikasi. `unit` kosong pada observasi; definisi/unit harus dari metadata indikator. |
| [IMF GDP Indonesia](https://www.imf.org/external/datamapper/api/v1/NGDP_RPCH/IDN) | HTTP 200, JSON, tanpa redirect dan tanpa header ACAO teramati untuk origin lokal; root `{values,api}`, `values.NGDP_RPCH.IDN` berisi 52 pasangan tahun-nilai, contoh 1980: 9.9 dan 1981: 7.6; metadata API `{version:"1",output-method:"json"}`. Katalog IMF menyebut satuan annual percent change dan vintage WEO Oktober 2026. | Historis dan proyeksi perlu dipisahkan berdasarkan metadata/aturan rilis yang tervalidasi. ACAO tidak teramati untuk request ini dan CSP demo tidak mengizinkan host; browser shell, lisensi dan rate limit belum diuji. |
| [IMF katalog](https://www.imf.org/external/datamapper/api/v1/indicators) | HTTP 200 JSON; root `{indicators,api}`. | Metadata bukan akses seri seluruh negara/indikator; lisensi dan browser belum diverifikasi. |
| [BIS dataflow](https://stats.bis.org/api/v1/dataflow) | HTTP 200 `application/xml;charset=UTF-8`, ACAO `http://localhost:4204`, XML `Structure`, 32 elemen Dataflow. Kandidat metadata untuk W11: `WS_CBS_PUB` Consolidated banking, `WS_LBS_D_PUB` Locational banking, `WS_DEBT_SEC2_PUB` International debt securities, `WS_TC` Total credit. | Kandidat katalog bukan query observasi terverifikasi; pilih dimensi dan definisi dengan pemilik data, periksa dataflow/version/query, lisensi, dan CSP demo. |
| [BPS dokumentasi OpenAPI](https://webapi.bps.go.id/documentation/openapi.yaml) | HTTP 200; dokumentasi memuat pola `list/model/subject/domain/{domain}/key/{key}`, `list/model/var/domain/{domain}/key/{key}` dan `list/model/data/domain/{domain}/var/{var}/th/{th}/key/{key}`. | Ini **bukan** uji validitas key atau respons statistik. Pagination, dimensi, ID dan data historis perlu discovery dengan kredensial. |

Dokumentasi World Bank dan IMF serta dataflow BIS ini memvalidasi **respons tertentu dari terminal**, bukan kesiapan produksi. CORS pada satu origin/route tidak dapat digeneralisasi. `localhost:4204` dan CDP masih tidak tersedia; percobaan shell aktual tidak dilakukan.

| Sumber/pengujian | Hasil yang diamati | Interpretasi dan batas |
| --- | --- | --- |
| World Bank CHN GDP growth, IDN CPI | `ReadTimeout` terminal, masing-masing 18 detik | Bukan bukti endpoint mati, CORS gagal, atau data tidak tersedia. |
| World Bank CHN GDP growth, `format=json` | Penelusuran web membuka respons `application/json` | Bukan tes terminal sukses, browser shell, atau jaminan seri mutakhir. [Respons](https://api.worldbank.org/v2/country/CHN/indicator/NY.GDP.MKTP.KD.ZG?format=json). |
| IMF `/api/v1/` | Terminal 200, JSON objek dengan key `api`, tanpa `Access-Control-Allow-Origin` teramati untuk origin uji | Metadata dasar; tidak membuktikan CORS untuk endpoint seri. |
| IMF `/api/v1/indicators` | Penelusuran web membaca katalog JSON | `indicators.NGDP_RPCH`: real GDP growth, annual percent change; `indicators.PCPIPCH`: inflasi rata-rata, annual percent change; sumber WEO Oktober 2026 pada respons teramati. [Katalog](https://www.imf.org/external/datamapper/api/v1/indicators). |
| IMF `/api/v1/NGDP_RPCH/IDN` | Penelusuran web membuka JSON | Nilai dan cakupan waktu belum diinspeksi secara lengkap; belum bukti akses browser shell. [Respons](https://www.imf.org/external/datamapper/api/v1/NGDP_RPCH/IDN). |
| OECD basis SDMX | Terminal 403 `text/plain`, header `Access-Control-Allow-Origin: http://localhost:4204` | Bukan bukti seluruh dataset/query OECD gagal; query dataset belum ditentukan. |
| BIS basis API | Terminal 200 JSON `{"v":"1.0.1"}`, `Access-Control-Allow-Origin: http://localhost:4204`, tanpa redirect | Ini hanya respons versi, bukan data BIS atau bukti browser shell. |
| UN Comtrade URL preview workbook | Terminal 200, JSON tidak dapat dibaca, content-type tidak teramati | Tidak dinyatakan respons data valid; periksa body aman, redirect sebenarnya, cakupan dan limit pada pengujian lanjutan. |
| Browser/shell | Pada audit awal permukaan browser/computer-use dan endpoint debugging lokal tidak tersedia. Pengguna kemudian melaporkan pengujian shell ICS untuk E09 seperti di atas. | Pengujian CSP E09 oleh pengguna menghasilkan blocked; browser shell untuk sumber lain belum diuji. |

[World Bank](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation) mendokumentasikan Indicators API tanpa key; [struktur query](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581) menjelaskan `format=json`, pagination dan filter. Dokumentasi tidak menggantikan pengujian di shell. [IMF DataMapper](https://www.imf.org/external/datamapper/api/v1/help) menyediakan discovery katalog; filter negara/seri tetap perlu diuji untuk data dan hak penggunaan.

## 3. Matriks kesiapan endpoint

URL mencantumkan placeholder ketika parameter belum diverifikasi. `CSP*` mengacu hanya pada header demo sebelumnya; seluruh CORS aktual browser, lisensi dan rate limit belum diverifikasi. Baris mengacu sheet **Daftar Endpoint**.

| ID | Provider; URL / parameter | Indikator, widget, baris; frekuensi workbook | Status dan blocker/tindakan |
| --- | --- | --- | --- |
| E01 | BPS `https://webapi.bps.go.id/v1/api/list/model/data/domain/0000/var/{VAR_ID}/th/{PERIOD_ID}/key/{API_KEY}` | PDB, CPI, kemiskinan, TPT, ekspor/impor, neraca, pengeluaran PDB; W01/02/03/05/08/12; 2–8; triwulan/bulan/semester | **Partially Ready:** katalog dan seri PDB W02 berhasil diakses dari PowerShell pengguna; CORS/CSP shell, kredensial browser dan hak public-client belum terverifikasi. Sumber BPS lain belum divalidasi. Lihat §4. |
| E02 | BI `https://www.bi.go.id/id/statistik/indikator/bi-rate.aspx` | BI-Rate; W01/04; 9; keputusan | **Partially Ready:** API lokal membaca tanggal dan tingkat dari tabel HTML BI tanpa cookie. Terminal/API terbukti; browser shell, hak penggunaan, dan histori 12 bulan penuh belum diverifikasi. |
| E03 | BI `https://www.bi.go.id/biwebservice/wskursbi.asmx/getSubKursJisdor3?mts=USD&startDate={YYYY-MM-DD}&endDate={YYYY-MM-DD}` | JISDOR; W01/04; 10; hari kerja | **Partially Ready:** XML rentang tanggal dan data 12 bulan berhasil diuji dari terminal dan API lokal tanpa cookie. Browser shell, hak penggunaan, dan pemeriksaan angka terhadap tabel BI perlu diverifikasi; hari tanpa observasi tetap kosong. |
| E04 | BI `https://www.bi.go.id/id/statistik/ekonomi-keuangan/seki/Default.aspx` | Devisa, M1/M2, BoP, kredit/deposito; W04/05/11; 11–14; bulanan/triwulan | **Partially Ready:** halaman cadangan devisa dapat dimuat, tetapi data memerlukan pemilihan periode dan belum ada kontrak terstruktur tervalidasi. Devisa, M1/M2, BoP, kredit/deposito belum terintegrasi; perlu dataset/kontrak dan hak penggunaan. |
| E06 | DJPPR `https://www.djppr.kemenkeu.go.id/` | Utang, yield SBN, kepemilikan asing; W01/07; 16, 43–44; harian–triwulan | **Unverified**; portal bukan feed; minta seri, URL dan lisensi. |
| E07 | OJK `https://www.ojk.go.id/id/kanal/perbankan/data-dan-statistik/` | NPL, CAR, aset, asuransi/pensiun; W11; 17; bulanan | **Unverified**; dataset, definisi, akses dan hak belum teruji. |
| E08 | LPS `https://www.lps.go.id/` | Tingkat penjaminan/simpanan; W11; 18; sesuai publikasi | **Unverified**; pilih publikasi/seri dan uji hak, akses dan tanggal efektif. |
| E09 | World Bank `https://api.worldbank.org/v2/country/{COUNTRY_CODE}/indicator/{INDICATOR}?format=json&per_page=100` | GDP growth `NY.GDP.MKTP.KD.ZG`, GDP `NY.GDP.MKTP.CD`, CPI `FP.CPI.TOTL.ZG`, pengangguran `SL.UEM.TOTL.ZS`, transaksi berjalan `BN.CAB.XOKA.GD.ZS`; W02/03/05/08/09/12; 19–23,31; tahunan | **Blocked** untuk CSP demo yang diamati; terminal CHN GDP kemudian 200 dan ACAO `*` (§2). Tanpa key menurut dokumentasi; CORS shell, masing-masing seri dan lisensi belum dibuktikan. |
| E10 | IMF `https://www.imf.org/external/datamapper/api/v1/{INDICATOR}/{COUNTRY}` | Utang % PDB dan outlook; W09; 24; tahunan/proyeksi | **Blocked** CSP demo; katalog dan seri GDP IDN teruji via terminal (§2), tanpa ACAO teramati; pemisahan aktual/proyeksi, CORS shell dan hak belum teruji. |
| E11 | IMF WEO `https://www.imf.org/en/Publications/WEO/weo-database` | Proyeksi GDP/inflasi; W09; 25; tahunan | **Blocked** CSP demo; URL hanya halaman unduhan; format, dataset, hak dan vintage belum teruji. |
| E12 | FRED `https://api.stlouisfed.org/fred/series/observations?series_id={SERIES_ID}&api_key={API_KEY}&file_type=json` | FEDFUNDS, DGS10, DGS2, CPIAUCSL, UNRATE; W07/10; 26–30; bulanan/harian | **Blocked** CSP demo dan key rahasia di browser. Key, masing-masing schema, CORS dan lisensi belum diuji. CPI indeks SA; FEDFUNDS effective bulanan. |
| E13 | CPB `https://www.cpb.nl/en/world-trade-monitor` | Volume perdagangan dunia; W12; 32; bulanan | **Blocked** CSP demo; portal, URL data, format, hak dan CORS belum dibuktikan. |
| E14 | OECD `https://sdmx.oecd.org/public/rest/v1/` | Leading indicators; W09; 33; bulanan | **Blocked** CSP demo; terminal base 403, dataset/dimensi belum dipilih. Uji query resmi, bukan hanya base. |
| E15 | BIS `https://stats.bis.org/api/v1/` | Cross-border banking, sekuritas, kredit; W11; 34; triwulan | **Blocked** CSP demo; terminal base dan dataflow 200 dengan ACAO lokal, bukan observasi. Dataset/dimensi dan izin belum teruji. |
| E16 | World Bank `https://www.worldbank.org/en/research/commodity-markets` | Pink Sheet Brent, batu bara, CPO, nikel, emas; W01/06; 35–39; bulanan; workbook 40 juga menyebut WB untuk gas | **Blocked** CSP demo; portal bukan feed. Temukan file resmi, seri/benchmark gas, format, lisensi, CORS, ukuran dan parsing. |
| E17 | EIA `https://api.eia.gov/v2/{ROUTE}?api_key={API_KEY}` | Gas dan minyak/energi; W06; 40–41; harian/bulanan | **Blocked** CSP demo dan key rahasia di browser; route, facets, benchmark, CORS, lisensi belum teruji. |
| E18 | IDX `https://www.idx.co.id/` | IHSG; W07; 42; harian | **Blocked** CSP demo; feed resmi, lisensi dan hak redistribusi belum terbukti. |
| E19 | CDS: `https://www.djppr.kemenkeu.go.id/` hanya referensi portal | CDS Indonesia; W07 pendukung; 45; harian | **Blocked**; belum ada feed resmi/izin terkonfirmasi; CSP bergantung host final. |
| E20 | ICE `https://www.theice.com/` | DXY; W07/10 pendukung; 46; harian | **Blocked** CSP demo; belum ada feed/izin redistribusi terkonfirmasi; proxy indeks tidak otomatis setara. |
| E21 | UN Comtrade `https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode=360&cmdCode=TOTAL&flowCode=X&partnerCode=0&partner2Code=0&motCode=0&aggregateBy=6&breakdownMode=classic` | Mitra dan HS; W05/12; 47; bulanan/tahunan | **Blocked** CSP demo; terminal 200 bukan JSON terbaca. Preview bukan bukti cakupan/ranking lengkap; uji periode, limit, hak dan query lengkap. |

Schema terverifikasi sebatas contoh §2: IMF katalog `indicators.{id}.{label,description,source,unit,dataset,last-modified}`, BIS base `{v}`. Schema observasi Wxx, field periode/satuan, pagination dan response error belum diverifikasi dan tidak boleh dikarang. Untuk semua URL di atas, `authentication`, CORS dan hak penggunaan **belum lulus** kecuali informasi spesifik yang ditulis di barisnya.

## 4. BPS: discovery dan peta indikator

**Discovery W03, 2 Desember 2026 (pengujian lokal agent):** WebAPI BPS domain `0000`, subject `3` Inflasi. Request `https://webapi.bps.go.id/v1/api/list/model/data/domain/0000/var/{VAR_ID}/th/{PERIOD_ID}/key/{API_KEY}` berhasil dengan status BPS `OK` dan `available` untuk variabel `2262` (inflasi bulanan M-to-M) dan `2263` (inflasi tahunan Y-on-Y), masing-masing persen dan basis IHK 2022=100. Kedua seri memiliki dimensi `vervar` 39 nilai dengan `9999` berlabel INDONESIA, `turvar` `0` (Tidak ada), `turtahun` 1–12 Januari–Desember dan 13 Tahunan. Label metadata membuktikan `th` 125=2025 dan 126=2026; jangan menafsirkan ID sebagai tahun. Respons memakai `var`, `vervar`, `turvar`, `tahun`, `turtahun` dan `datacontent`; kunci nilai yang teramati berbentuk gabungan `vervar + var + turvar + th + turtahun`. Dalam respons yang diuji, November 2026 Indonesia: MoM −0,04% dan YoY 3,01%; Desember 2026 tidak memiliki nilai. Histori 2025–November 2026 terbaca, termasuk deflasi. Variabel `1` juga mengandung Indonesia dan nilai MoM yang sama untuk 2025–2026, tetapi memiliki dimensi kota; kandidat 2262/2263 lebih konsisten basisnya. Verifikasi label dan dimensi setiap respons, revisi/seri lintas basis, rentang histori lebih lama, serta uji melalui API dan shell tetap diperlukan. Tidak ada kredensial atau URL berisi kredensial dicatat.

**Pembaruan 2 Desember 2026:** Pengguna berhasil memanggil endpoint W02 lokal melalui Postman dan memverifikasi data aktual tampil di shell melalui API lokal. Q3 2026 adalah 5,47% YoY; integrasi lokal berhasil, sementara deployment demo dan kesiapan rilis belum diverifikasi. Discovery W03 dari proses lokal berhasil membaca katalog BPS domain `0000`: subject `3` (Inflasi), kandidat variabel `1` (Inflasi Bulanan M-to-M, persen). Seri YoY nasional, dimensi, histori, periode dan respons data untuk W03 belum divalidasi; jangan mengasumsikan kandidat tersebut memenuhi seluruh kebutuhan W03.

**Uji service backend W02 lokal:** service .NET berhasil membaca BPS dengan konfigurasi lokal, menghasilkan total YoY Q3 2026 5,47% dan lima komponen. Pengguna kemudian menguji endpoint HTTP dan memverifikasi data tampil di shell melalui API lokal. Deployment demo dan kesiapan rilis belum diverifikasi.

**Pembaruan 1 Desember 2026:** Pengguna menguji katalog subject, katalog variabel, daftar periode, dan data statistik BPS dari PowerShell lokal dengan key sementara. Semuanya melaporkan `status: OK` dan `data-availability: available`; ini memvalidasi penggunaan key untuk request tersebut. Agent tidak menjalankan ulang request berautentikasi. CORS/CSP shell, kebijakan penggunaan key di browser produksi, dan hak public-client belum terverifikasi.

Pengguna kemudian melaporkan hasil katalog nasional: `sub_id: 169` untuk **Produk Domestik Bruto (Pengeluaran)** dan `sub_id: 11` untuk **Produk Domestik Bruto (Lapangan Usaha)**. Keduanya berada pada `subcat_id: 2`.

Katalog variabel subject 169 mencantumkan `var_id: 108` **[Seri 2010] Laju Pertumbuhan PDB menurut Pengeluaran**, bersatuan persen. Respons data mengonfirmasi dimensi pertumbuhan triwulanan y-on-y dan nilai per komponen; ini seri utama yang sesuai untuk W02. `var_id: 1655` adalah seri yoy triwulanan tahun dasar 2000, sedangkan `var_id: 2129` adalah sumber/kontribusi pertumbuhan dan tidak boleh diperlakukan sebagai laju pertumbuhan komponen.

Katalog periode untuk `var_id: 108` mengembalikan `th_id` 110–126. Pengujian data memetakan ID periode 119–126 ke tahun 2019–2026; pada respons tahun 2026, `turtahun` 31–34 berarti Triwulan I–IV dan 35 Tahunan. `turvar` 3/4/5 masing-masing c-to-c, q-to-q, dan y-on-y.

Respons `var_id: 108`, `th_id: 126` memiliki dimensi `vervar`, `turvar`, `tahun`, `turtahun`, `datacontent`; `vervar` memuat komponen pengeluaran dan total PDB (`val=800`). Contoh key respons `100108512633` berarti konsumsi rumah tangga, y-on-y, 2026 Triwulan III. Akses berhasil dari PowerShell lokal pengguna; shell/browser, hak penggunaan dan kelayakan secret pada browser belum diuji.

**Koreksi berdasarkan ekstraksi datacontent pengguna:** nilai `800108512633` untuk **total PDB y-on-y Triwulan III 2026 adalah 5.47%**. Nilai y-on-y komponen yang tercetak meliputi konsumsi rumah tangga 5.04%, LNPRT 5.02%, konsumsi pemerintah 8.95%, PMTB 6.06%, ekspor 4.59%, dan impor 7.31%; rincian subkomponen juga tersedia. Perubahan komponen tersebut adalah laju pertumbuhan masing-masing, **bukan kontribusi** ke pertumbuhan total. Baris perubahan inventori tidak tampak pada keluaran pengguna dan belum boleh dianggap nol atau tersedia. Angka ini bukti respons aktual yang dijalankan pengguna, bukan hasil permintaan agent atau bukti akses browser shell.

Untuk total PDB y-on-y (`vervar=800`, `turvar=5`), histori 2019–2026 berhasil diperoleh dari PowerShell pengguna. 2020: Q1 2.97%, Q2 −5.32%, Q3 −3.49%, Q4 −2.17%; 2021 Q1 −0.69%. Contoh tambahan Q3 2026: total PDB 5.47%, konsumsi rumah tangga 5.04%, LNPRT 5.02%, konsumsi pemerintah 8.95%, PMTB 6.06%, ekspor 4.59%, dan impor 7.31%. Baris perubahan inventori tidak tampil pada output komponen dan belum dianggap nol. Q4 2026 belum tersedia. Laju pertumbuhan komponen bukan kontribusi terhadap pertumbuhan PDB.

**Discovery lokal untuk W02 berhasil; validasi akses browser tetap belum terpenuhi.** Subject 169, variabel 108, dimensi, sampel Q3 2026 dan histori total 2019–Q3 2026 telah divalidasi melalui request PowerShell yang dijalankan pengguna. CORS/CSP di shell, hak pemakaian untuk aplikasi, penggunaan key dalam browser produksi, serta validasi seri BPS bagi widget lain masih terbuka. Jangan memasukkan key ke source atau bundle MFE.

Ketentuan resmi [WebAPI BPS](https://webapi.bps.go.id/developer/) menyebut Token API bersifat unik dan rahasia, melarang publikasi atau pembagian token, dan mewajibkan pengguna mengamankannya pada aplikasi/server. Karena request WebAPI menempatkan key pada path URL, pemanggilan langsung dari browser dapat mengeksposnya melalui DevTools dan lapisan jaringan. Dengan batasan MFE-only tanpa backend/proxy, integrasi produksi langsung belum disetujui; perlu konfirmasi tertulis dari pemilik kredensial/BPS tentang mekanisme public-client yang diizinkan, atau keputusan arsitektur dari pemilik proyek. Jangan bundel key untuk menghilangkan blocker.

Menurut [ketentuan BPS](https://webapi.bps.go.id/developer/), token API bersifat rahasia dan tidak boleh dibagikan atau dipublikasikan. Pola API BPS menempatkan key pada path URL; path dapat tercatat pada sistem jaringan atau layanan di luar kontrol klien. Input tersembunyi dan penanganan error tanpa output hanya mengurangi risiko lokal, **tidak menjamin** ketiadaan log pada proxy atau provider. Pemilik kredensial perlu memastikan persetujuan organisasi dan menggunakan environment yang disetujui. Keberhasilan uji key tidak mengizinkan distribusi key rahasia dalam browser MFE.

### Langkah lokal bagi pemilik key

Jalankan pada PowerShell Windows yang tepercaya, dengan transkripsi, perekaman terminal dan debugging jaringan dimatikan sesuai kebijakan organisasi. Tempel **perintah berikut tanpa key**, lalu ketik/paste key hanya pada prompt tersembunyi; jangan bagikan screenshot, key, URL request penuh atau exception mentah. Script memanggil **katalog subject**, bukan menganggap statistik valid, dan hanya mencetak status HTTP serta nama field tingkat atas. Tutup terminal setelah uji. Jika kontrol organisasi mencatat URL keluar, jangan jalankan sampai pemilik keamanan menyetujui mitigasinya.

```powershell
$bpsSecure = Read-Host 'Masukkan API key BPS' -AsSecureString
$bpsPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($bpsSecure)
try {
  $bpsKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bpsPtr)
  $bpsUri = 'https://webapi.bps.go.id/v1/api/list/model/subject/domain/0000/key/' + [Uri]::EscapeDataString($bpsKey)
  $bpsResponse = Invoke-WebRequest -Uri $bpsUri -TimeoutSec 30 -ErrorAction Stop
  $bpsJson = $bpsResponse.Content | ConvertFrom-Json -ErrorAction Stop
  Write-Host ('HTTP: ' + [int]$bpsResponse.StatusCode)
  Write-Host ('Field tingkat atas: ' + (($bpsJson.PSObject.Properties.Name) -join ', '))
  Write-Host 'HTTP 200 belum membuktikan key valid; periksa status aplikasi BPS secara sanitasi.'
} catch {
  $bpsStatus = $_.Exception.Response.StatusCode
  if ($null -ne $bpsStatus) { Write-Host ('HTTP: ' + [int]$bpsStatus) }
  Write-Host 'Request atau parsing gagal. Jangan kirim pesan error mentah atau URL lengkap.'
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bpsPtr)
  Remove-Variable bpsKey,bpsUri,bpsResponse,bpsJson,bpsSecure,bpsPtr,bpsStatus -ErrorAction SilentlyContinue
}
```

Kirim hanya status HTTP dan nama field yang tampil, tanpa respons mentah sebelum disanitasi. Untuk melanjutkan seluruh discovery oleh agent, key perlu tersedia hanya dalam **environment proses agent yang baru diluncurkan** melalui prompt tersembunyi atau secret manager lokal yang disetujui, tanpa shell history/log; variabel proses yang diatur di terminal lain tidak otomatis muncul di agent yang sudah berjalan. Jangan menyimpan key di environment permanen atau file workspace. Agent harus menonaktifkan output URL/error dan tidak mencatat nilai. Response status aplikasi BPS, pagination dan metadata tetap harus dianalisis tanpa mengungkap key.

Seluruh baris berikut berstatus **belum teridentifikasi**: VAR_ID, PERIOD_ID, dimensi, nilai, satuan, frekuensi respons dan histori. Frekuensi kolom adalah target workbook, bukan hasil request. Domain workbook `0000` bermaksud nasional; harus divalidasi pada katalog BPS. `th` dan PERIOD_ID tidak boleh diasumsikan identik dengan tahun kalender.

| Indikator | Widget | Target/frekuensi | Hal yang wajib dibuktikan |
| --- | --- | --- | --- |
| PDB riil YoY | W01/02 | Triwulan | Konsep riil, YoY, cakupan nasional, pengkodean triwulan dan revisi. |
| PDB pengeluaran/konsumsi rumah tangga | W02 | Triwulan | Dimensi komponen, unit, nilai vs laju vs kontribusi. |
| Inflasi CPI | W01/03 | Bulanan | Nasional, YoY vs MoM, satuan persen, basis dan waktu. |
| Kemiskinan | W08 | Semester | Definisi populasi, periode survei, satuan. |
| Tingkat pengangguran terbuka | W08 | Semester | Sakernas, definisi, periode dan cakupan. |
| Ekspor/impor | W05/12 | Bulanan | Nilai, mata uang, FOB/CIF, periode dan klasifikasi. |
| Neraca perdagangan | W05 | Bulanan | Seri resmi atau selisih hanya setelah definisi, mata uang dan periode cocok. |

Discovery berikutnya: baca dokumentasi resmi [BPS WebAPI](https://webapi.bps.go.id/developer/); lakukan validasi key dalam proses sementara tanpa merekam nilai/URL, telusuri subject → variable → domain → periode/dimensi, ambil metadata dan beberapa observasi historis, lalu catat ID yang **benar-benar dikembalikan** beserta request template placeholder dan contoh respons sanitasi. Berhenti dan catat error tanpa mencetak URL/credential. Key sementara tidak menyelesaikan ketentuan penggunaan secret di frontend produksi.

## 5. Rekonsiliasi workbook, PRD dan audit

- Excel sudah tersedia, memperbaiki keterbatasan audit. Nama file berbeda dari rujukan `(1)`, tidak berarti ada versi kedua. Peta baris W01–W12 PRD bagian 2 sesuai nomor baris workbook; setiap baris 2–47 terpetakan oleh daftar di bawah atau secara eksplisit di luar scope.
- Baris 15: pendapatan/belanja/defisit APBN adalah E05/W13 di luar scope; jangan memodifikasi Postur APBN. Baris 16 adalah E06/W07, bukan izin memodifikasi widget tersebut.
- Baris 40 menyebut World Bank **dan** EIA untuk gas; katalog E16 PRD menyebut baris 35–39 sedangkan W06 menyebut baris 40 dan E16/E17. Ini celah mapping, bukan bukti Pink Sheet memiliki seri gas yang cocok. Konfirmasi benchmark, seri dan sumber.
- Baris 7 menyebut neraca turunan yang hanya sah bila ekspor/impor sepadan. Preview Comtrade baris 47 bukan bukti data lengkap. CPI FRED adalah indeks, FEDFUNDS effective bukan target, dan ILO World Bank bukan TPT BPS.
- Pemetaan coverage baris: W01 `2,3,9,10,43,35`; W02 `2,8,19`; W03 `3,21`; W04 `9–12,14`; W05 `6,7,11,13,23,47`; W06 `35–41`; W07 `16,27,42–46`; W08 `4,5,22`; W09 `19–25,31,33`; W10 `26–30,46`; W11 `14,17,18,34`; W12 `6,31,32,47`; di luar scope `15`.
- Tidak ada perbedaan autentikasi/frekuensi yang terbukti dari respons aktual; nilai workbook tetap dugaan awal sampai metadata seri diperiksa. IMF WEO katalog, portal BI/DJPPR/OJK/LPS/IDX dan halaman Pink Sheet/CPB tidak disamakan dengan API.

## 6. Dependency dan tindak lanjut

1. Sediakan **hanya untuk proses lokal** kanal secret injection yang disetujui; jalankan discovery BPS tanpa logging kredensial. Konfirmasi kebijakan resmi public-client BPS/FRED/EIA. Tidak ada mekanisme aman yang diasumsikan.
2. Pemilik platform menilai CSP untuk sumber yang dibutuhkan dan menyediakan lingkungan uji shell. Tidak ada perubahan CSP/shell dalam proyek ini. Uji setiap host final, redirect, preflight bila relevan dan respons terbaca, lalu catat tanggal/origin.
3. Pemilik data menetapkan seri resmi BI, DJPPR, OJK, LPS; query IMF/OECD/BIS, file CPB/Pink Sheet, kelengkapan Comtrade, cakupan lisensi IDX/ICE/CDS, serta batas penggunaan/atribusi setiap provider.
4. Pemilik produk menetapkan rentang historis/default filter, minimum data per grafik, definisi stale per seri dan apakah rilis parsial disetujui. Tidak menghalangi desain UI/test fixture untuk indikator lain.
