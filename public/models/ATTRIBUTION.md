# Atribusi & Lisensi Model Anatomi 3D (Scientific 3D Model Provenance & Attribution)

Seluruh aset model anatomi 3D berformat `.glb` pada platform **ANATOMY 3D – EXPLORE THE HUMAN BODY (Scientific Atlas Edition)** dikurasi dari basis data referensi anatomi medis terbuka yang terverifikasi secara ilmiah. Tidak ada model organ yang digambar ulang menggunakan bentuk primitif generik buatan AI.

---

## 1. BodyParts3D — DBCLS / ROIS, Jepang (`CC BY-SA 2.1 JP`)

Digunakan untuk kerangka koordinat tubuh manusia utuh (`full-body.glb`), 11 sistem anatomi makroskopis, serta struktur organ tulang bilateral, otot rangka kanan-kiri, jantung & pembuluh darah bilateral, otak & sumsum tulang belakang, pleksus servikalis & saraf frenikus, paru-paru kanan (3 lobus) & kiri (2 lobus), saluran cerna, saluran kemih makro, kelenjar endokrin, mata kanan & mata kiri (`FJ1282..FJ1360`, 25 struktur per orbita + kiasma & traktus optikus `FJ7501..FJ7503`), serta geligi.

- **Sitasi Ilmiah:** Mitsuhashi, N., Fujieda, K., Tamura, T., Kawamoto, S., Takagi, T., & Okubo, K. (2009). *BodyParts3D: 3D structure database for anatomical concepts.* **Nucleic Acids Research**, 37(Database issue), D782–D785. DOI: `https://doi.org/10.1093/nar/gkn613`
- **Pemegang Hak Cipta:** © The Database Center for Life Science (DBCLS), Research Organization of Information and Systems (ROIS), Jepang.
- **Lisensi:** [Creative Commons Attribution-ShareAlike 2.1 Japan (CC BY-SA 2.1 JP)](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en)
- **Konversi GLB Perantara:** [Kevin-Mattheus-Moerman/BodyParts3D](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D) & [OrganUI 3D Anatomy](https://github.com/organui) (konversi mesh FMA / *Foundational Model of Anatomy* ke format glTF 2.0).

---

## 2. NIH HuBMAP — Human Reference Atlas / Visible Human Project (`CC BY 4.0`)

Digunakan untuk model organ individual beresolusi struktur internal tinggi:
- **Ginjal Internal (`organs/ginjal-kiri.glb`, `organs/ginjal-kanan.glb`)**: 23 struktur internal ginjal (*Visible Human Male Left Kidney & Renal Pelvis* — kapsul fibrosa, korteks luar, kolumna renalis, 9 piramida medula renalis, 9 papila renalis, hilum, dan pelvis renalis).
- **Sistem Reproduksi Wanita (`organs/uterus-ovarium.glb`)**: 26 struktur anatomi panggul wanita (*Visible Human Female Reproductive Reference Organ* — fundus, korpus, istmus, serviks uteri, endometrium, tuba falopi, infundibulum, fimbriae, ovarium kanan & kiri, serta ligamen penyangga).
- **Nodus Limfa Internal (`organs/nodus-limfa.glb`)**: 7 struktur mikro-makroskopis kelenjar getah bening (*NIH HRA Reference Lymph Node* — kapsul, trabekula, folikel limfoid, parakorteks, sinus medularis, pembuluh limfa aferen/eferen, dan vaskularisasi).

- **Sitasi Ilmiah:** Börner, K., Teichmann, S. A., Quardokus, E. M., et al. (2021). *Anatomical structures, cell types and biomarkers of the Human Reference Atlas.* **Nature Cell Biology**, 23, 1117–1128. DOI: `https://doi.org/10.1038/s41556-021-00788-6`
- **Sumber Resmi:** NIH Common Fund Human BioMolecular Atlas Program (HuBMAP) & National Library of Medicine (NLM) Visible Human Project (`https://humanatlas.io`).
- **Lisensi:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)

---

## 3. Z-Anatomy Open Medical Atlas (`CC BY-SA 4.0`)

Digunakan untuk:
- **Sistem Saraf Perifer & Otonom Bilateral Lengkap (`nervous-system.glb`, `saraf-kranial.glb`, `saraf-spinal.glb`, `pleksus-saraf.glb`, `saraf-otonom.glb`, `saraf-ekstremitas-atas-kanan/kiri.glb`, `saraf-ekstremitas-bawah-kanan/kiri.glb`)**: 12 pasang saraf kranial (CN I–XII kanan & kiri termasuk nervus vagus torako-abdominal), 31 pasang saraf spinal & nervus interkostalis, pleksus brakialis/lumbalis/sakralis bilateral, trunkus simpatikus kanan & kiri, serta percabangan saraf ekstremitas atas (aksilaris, muskulokutaneus, radialis, medianus, ulnaris) dan bawah (femoralis, obturatorius, ischiadicus/skiatik, tibialis, fibularis komunis) hingga tangan dan kaki.
- **Telinga Kanan & Kiri (`organs/telinga-kanan.glb`, `organs/telinga-kiri.glb`)**: masing-masing 16 struktur mencakup daun telinga (*auricula*), liang telinga luar, membran timpani, tulang pendengaran (*malleus*, *incus*, *stapes*), tuba auditiva, korda timpani, koklea, vestibula, kanalis semisirkularis, serta saraf vestibulokoklearis (CN VIII) yang diko-registrasikan pada tulang temporal kanan & kiri.

- **Sumber Resmi:** Z-Anatomy Project (Gauthier Kervyn & kontributor anatomi terbuka, `https://www.z-anatomy.com`).
- **Lisensi:** [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/)

---

## 4. Penampang Lapisan Kulit / Integumen (`CC0 1.0`)

Digunakan untuk model **Penampang Tiga Lapisan Kulit (`organs/kulit-integumen.glb`)**: 13 struktur histo-anatomis mencakup *epidermis*, *dermis*, jaringan subkutan (*hypodermis*), batang & folikel rambut, otot *arrector pili*, kelenjar keringat ekrin, kelenjar sebasea, pleksus kapiler kulit, dan reseptor korpuskula Pacini.

- **Lisensi:** [CC0 1.0 Universal Public Domain Dedication](https://creativecommons.org/publicdomain/zero/1.0/)

---

## Daftar Berkas Model pada `public/models/`

### A. Model Tubuh Utuh & 11 Sistem Organ
1. `full-body.glb` — Integrasi 11 sistem anatomi manusia (70 organ ko-teregistrasi, 1.067 sub-mesh bilateral kanan, kiri, & midline) dalam satu kerangka koordinat milimeter BodyParts3D.
2. `skeletal-system.glb` — Sistem Rangka (*Systema Skeletale*)
3. `muscular-system.glb` — Sistem Otot (*Systema Musculare*)
4. `respiratory-system.glb` — Sistem Pernapasan (*Systema Respiratorium*)
5. `digestive-system.glb` — Sistem Pencernaan (*Systema Digestorium*)
6. `circulatory-system.glb` — Sistem Peredaran Darah (*Systema Cardiovasculare*)
7. `nervous-system.glb` — Sistem Saraf (*Systema Nervosum*)
8. `urinary-system.glb` — Sistem Kemih (*Systema Urinarium*)
9. `reproductive-system.glb` — Sistem Reproduksi (*Systema Genitale*)
10. `lymphatic-system.glb` — Sistem Limfatik & Imun (*Systema Lymphoideum*)
11. `endocrine-system.glb` — Sistem Endokrin (*Systema Endocrinum*)
12. `sensory-system.glb` — Sistem Indra & Integumen (*Organa Sensuum & Integumentum*)

### B. Model Studio Organ Individual (`public/models/organs/*.glb`)
73 berkas `.glb` organ individual kanonik (+ 4 berkas alias kompatibilitas mundur) terpusat (*origin-centered*) dengan sub-mesh bernama `{organId}__{right-|left-|midline-}{substruktur}` untuk eksplorasi struktur internal, *filter sisi kanan/kiri*, *exploded view*, *cross-section clipping*, dan penandaan tiga dimensi.

---

## Pernyataan Kontrol Kualitas Ilmiah & Penafian

Pada proyek penelitian ini, mesh dari sumber-sumber ilmiah di atas dinormalisasi orientasinya, diberi penamaan node semantik `{organId}__{substruktur}`, serta dikompresi menggunakan `meshoptimizer` dan kuantisasi atribut (`KHR_mesh_quantization`) agar dapat diakses secara responsif pada peramban desktop maupun ponsel tanpa merusak proporsi morfologi aslinya.

**Catatan Validasi Akademik:** Meskipun seluruh geometri bersumber dari dataset anatomi medis bereputasi (DBCLS BodyParts3D, NIH HuBMAP Visible Human Project, dan Z-Anatomy), pengelompokan edukatif dan narasi Bahasa Indonesia pada aplikasi ini belum menjalani peninjauan klinis formal oleh dokter spesialis anatomi. Aplikasi ini ditujukan murni sebagai media pembelajaran ilmiah masyarakat umum dan mahasiswa, bukan untuk diagnosis medis atau perencanaan pembedahan klinis.
