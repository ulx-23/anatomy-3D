import type { ComparativePair } from '../types/anatomy';

export const COMPARATIVE_PAIRS: ComparativePair[] = [
  {
    id: 'mata-kanan-vs-kiri',
    title: 'Mata Kanan (Right Eye) vs Mata Kiri (Left Eye)',
    category: 'Penglihatan Binokular & Jalur Optikus',
    leftOrganId: 'mata-kanan',
    rightOrganId: 'mata-kiri',
    summary:
      'Sepasang bola mata kanan dan kiri bekerja secara terkonjugasi di kedua rongga orbita untuk menyatukan medan pandang stereoskopis 3D melalui persilangan Kiasma Optikum.',
    differences: [
      {
        aspect: 'Posisi & Topografi Aparatus Lakrimal',
        leftNote: 'Orbita kanan: kelenjar lakrimalis di superolateral kanan, duktus nasolakrimalis di medial kanan.',
        rightNote: 'Orbita kiri: kelenjar lakrimalis di superolateral kiri, duktus nasolakrimalis bermuara ke meatus nasi kiri.',
      },
      {
        aspect: 'Koordinasi Otot Ekstraokular Horizontal',
        leftNote: 'Lirik kanan: kontraksi M. rektus lateralis kanan (CN VI kanan).',
        rightNote: 'Lirik kanan: kontraksi simultan M. rektus medialis kiri (CN III kiri).',
      },
      {
        aspect: 'Persilangan Serabut Kiasma Optikum',
        leftNote: 'Serabut retina nasal kanan menyilang ke traktus optikus kiri; temporal tetap di kanan.',
        rightNote: 'Serabut retina nasal kiri menyilang ke traktus optikus kanan; temporal tetap di kiri.',
      },
    ],
  },
  {
    id: 'telinga-kanan-vs-kiri',
    title: 'Telinga Kanan (Right Ear) vs Telinga Kiri (Left Ear)',
    category: 'Lokalisasi Suara Binaural & Keseimbangan',
    leftOrganId: 'telinga-kanan',
    rightOrganId: 'telinga-kiri',
    summary:
      'Kedua telinga tertanam berhadapan cermin pada tulang temporal kanan dan kiri untuk mendeteksi arah suara serta rotasi kepala tiga dimensi.',
    differences: [
      {
        aspect: 'Orientasi Anatomis Lateral–Medial',
        leftNote: 'Aurikula menghadap lateral kanan; koklea & CN VIII mengarah medial kiri menuju pons kanan.',
        rightNote: 'Aurikula menghadap lateral kiri; koklea & CN VIII mengarah medial kanan menuju pons kiri.',
      },
      {
        aspect: 'Fungsi Pendengaran Binaural',
        leftNote: 'Menerima gelombang suara dari kanan lebih awal beberapa ratus mikrodetik.',
        rightNote: 'Selisih waktu & intensitas dengan telinga kanan diolah batang otak untuk menentukan arah sumber suara.',
      },
    ],
  },
  {
    id: 'paru-kanan-vs-kiri',
    title: 'Paru-Paru Kanan (Right Lung) vs Paru-Paru Kiri (Left Lung)',
    category: 'Asimetri Anatomis Rongga Toraks',
    leftOrganId: 'paru-paru-kanan',
    rightOrganId: 'paru-paru-kiri',
    summary:
      'Kedua paru-paru tidak identik secara morfologis karena adaptasi ruang mediastinum terhadap apeks jantung di kiri dan kubah hati di kanan.',
    differences: [
      {
        aspect: 'Jumlah Lobus & Fisura',
        leftNote: '3 Lobus (Superior, Medius, Inferior) dipisahkan fisura oblik dan fisura horizontal.',
        rightNote: '2 Lobus (Superior termasuk Lingula, dan Inferior) dipisahkan satu fisura oblik.',
      },
      {
        aspect: 'Takik Jantung & Bronkus Utama',
        leftNote: 'Tanpa takik jantung; bronkus utama kanan lebih pendek, lebar, dan lebih vertikal.',
        rightNote: 'Memiliki takik jantung (cardiac notch) & lingula; bronkus utama kiri lebih panjang dan miring.',
      },
      {
        aspect: 'Dimensi Vertikal',
        leftNote: 'Sedikit lebih pendek namun lebih lebar karena diafragma kanan terangkat oleh lobus hati.',
        rightNote: 'Sedikit lebih panjang dan lebih ramping.',
      },
    ],
  },
  {
    id: 'ginjal-kanan-vs-kiri',
    title: 'Ginjal Kanan (Right Kidney) vs Ginjal Kiri (Left Kidney)',
    category: 'Asimetri Topografi & Vaskularisasi Renal',
    leftOrganId: 'ginjal-kanan',
    rightOrganId: 'ginjal-kiri',
    summary:
      'Perbandingan ketinggian vertebra retroperitoneal serta perbedaan panjang arteri dan vena renalis kanan-kiri.',
    differences: [
      {
        aspect: 'Ketinggian Posisi Anatomis',
        leftNote: 'Setinggi T12–L3 (1–2 cm lebih rendah karena ruang di atasnya ditempati hati).',
        rightNote: 'Setinggi T11–L2 (lebih tinggi, berbatasan dengan limpa dan ekor pankreas).',
      },
      {
        aspect: 'Arteri & Vena Renalis',
        leftNote: 'Arteri renalis kanan lebih panjang di belakang IVC; vena renalis kanan pendek.',
        rightNote: 'Vena renalis kiri jauh lebih panjang melintasi depan aorta dan menerima vena adrenal/gonad kiri.',
      },
    ],
  },
  {
    id: 'adrenal-kanan-vs-kiri',
    title: 'Kelenjar Adrenal Kanan vs Kelenjar Adrenal Kiri',
    category: 'Perbedaan Bentuk Morfologis Endokrin',
    leftOrganId: 'kelenjar-adrenal-kanan',
    rightOrganId: 'kelenjar-adrenal-kiri',
    summary:
      'Contoh klasik organ berpasangan yang memiliki bentuk geometri berbeda antara sisi kanan dan sisi kiri.',
    differences: [
      {
        aspect: 'Bentuk Geometri Kelenjar',
        leftNote: 'Berbentuk piramida segitiga (pyramidal) tepat di puncak kutub atas ginjal kanan.',
        rightNote: 'Berbentuk bulan sabit pipih (semilunar) memanjang di tepi superomedial ginjal kiri.',
      },
      {
        aspect: 'Muara Drainase Vena Suprarenalis',
        leftNote: 'Vena suprarenalis kanan sangat pendek bermuara langsung ke Vena Kava Inferior.',
        rightNote: 'Vena suprarenalis kiri turun bermuara ke dalam Vena Renalis Kiri.',
      },
    ],
  },
  {
    id: 'saraf-tungkai-kanan-vs-kiri',
    title: 'Saraf Perifer Tungkai Kanan vs Tungkai Kiri',
    category: 'Jalur Saraf Skiatik, Femoralis & Tibialis-Fibularis',
    leftOrganId: 'saraf-ekstremitas-bawah-kanan',
    rightOrganId: 'saraf-ekstremitas-bawah-kiri',
    summary:
      'Perbandingan simetri bilateral persarafan motorik-sensorik ekstremitas bawah dari pleksus lumbosakralis hingga jari kaki.',
    differences: [
      {
        aspect: 'Kompartemen Anterior-Medial',
        leftNote: 'N. Femoralis, N. Safenus & N. Obturatorius Kanan (L2–L4 kanan).',
        rightNote: 'N. Femoralis, N. Safenus & N. Obturatorius Kiri (L2–L4 kiri).',
      },
      {
        aspect: 'Kompartemen Posterior & Kaki',
        leftNote: 'N. Skiatik -> N. Tibialis, N. Suralis & N. Fibularis Komunis Kanan hingga kaki kanan.',
        rightNote: 'N. Skiatik -> N. Tibialis, N. Suralis & N. Fibularis Komunis Kiri hingga kaki kiri.',
      },
    ],
  },
  {
    id: 'tangan-kanan-vs-kiri',
    title: 'Tulang Tangan Kanan vs Tulang Tangan Kiri',
    category: 'Kiralitas Rangka Apendikular (27 vs 27 Tulang)',
    leftOrganId: 'tangan-kanan',
    rightOrganId: 'tangan-kiri',
    summary:
      'Pasangan kiral 27 tulang karpal, metakarpal, dan falang kanan serta kiri dengan kontrol korteks motorik menyilang.',
    differences: [
      {
        aspect: 'Orientasi Radial–Ulnar',
        leftNote: '27 tulang tangan kanan; ibu jari & skafoid di sisi lateral kanan.',
        rightNote: '27 tulang tangan kiri; ibu jari & skafoid di sisi lateral kiri.',
      },
      {
        aspect: 'Kendali Kortikal Kontralateral',
        leftNote: 'Dikendalikan terutama oleh korteks motorik primer hemisfer otak kiri.',
        rightNote: 'Dikendalikan terutama oleh korteks motorik primer hemisfer otak kanan.',
      },
    ],
  },
];
