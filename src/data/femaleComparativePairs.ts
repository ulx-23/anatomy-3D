import type { ComparativePair } from '../types/anatomy';

export const FEMALE_COMPARATIVE_PAIRS: ComparativePair[] = [
  {
    id: 'f-payudara-kanan-vs-kiri',
    title: 'Payudara Kanan vs Payudara Kiri (Bilateral Mammary Glands)',
    category: 'Anatomi Internal Kelenjar Susu & Drainase Aksila',
    leftOrganId: 'f-payudara-kanan',
    rightOrganId: 'f-payudara-kiri',
    summary:
      'Kedua payudara perempuan merupakan struktur kelenjar eksokrin bilateral terpisah di atas fasia M. pektoralis mayor kanan dan kiri dengan 15–20 lobus radier, duktus laktiferus, dan ligamen Cooper.',
    differences: [
      {
        aspect: 'Posisi Toraks & Ekor Aksila Spence',
        leftNote: 'Dinding toraks anterolateral kanan (iga II–VI); ekor aksila Spence menjulur ke fosa aksilaris kanan.',
        rightNote: 'Dinding toraks anterolateral kiri (iga II–VI) tepat di depan perikardium jantung; ekor aksila menjulur ke aksila kiri.',
      },
      {
        aspect: 'Muara Akhir Drainase Limfatik',
        leftNote: '>75% ke KGB Aksilaris Kanan lalu bermuara melalui Right Lymphatic Duct ke pertemuan vena subklavia-jugularis kanan.',
        rightNote: '>75% ke KGB Aksilaris Kiri lalu bermuara ke sistem Ductus Thoracicus di pertemuan vena kiri.',
      },
      {
        aspect: 'Variasi Fisiologis Simetri',
        leftNote: 'Memiliki 15–20 lobus independen, duktus & sinus laktiferus tersendiri.',
        rightNote: 'Sedikit perbedaan volume fisiologis (umumnya payudara kiri sedikit lebih besar) adalah variasi anatomi normal.',
      },
    ],
  },
  {
    id: 'f-ovarium-kanan-vs-kiri',
    title: 'Ovarium Kanan (Right Ovary) vs Ovarium Kiri (Left Ovary)',
    category: 'Asimetri Drainase Vena Gonad & Topografi Pelvis Perempuan',
    leftOrganId: 'f-ovarium-kanan',
    rightOrganId: 'f-ovarium-kiri',
    summary:
      'Kedua ovarium terletak di fosa ovarika dinding lateral panggul ginekoid perempuan dan bergantian mematangkan folikel ovulasi, namun memiliki perbedaan drainase vena dan hubungan viseral penting.',
    differences: [
      {
        aspect: 'Drainase Vena Ovarika',
        leftNote: 'Vena ovarika kanan naik miring dan bermuara langsung ke Vena Kava Inferior (IVC) dengan sudut lancip.',
        rightNote: 'Vena ovarika kiri bermuara tegak lurus (90°) ke Vena Renalis Kiri terlebih dahulu sebelum mencapai IVC.',
      },
      {
        aspect: 'Hubungan Organ Sekitar (Diagnosis Diferensial)',
        leftNote: 'Berdekatan langsung dengan sekum dan apendiks vermiformis di kuadran kanan bawah.',
        rightNote: 'Berbatasan dekat dengan kolon sigmoideum di sisi kiri pintu atas panggul.',
      },
      {
        aspect: 'Siklus Folikulogenesis & Corpus Luteum',
        leftNote: 'Memuat korteks folikular, folikel Graaf, dan korpus luteum penghasil progesteron-estradiol.',
        rightNote: 'Berkoordinasi secara bergantian melalui umpan balik FSH/LH hipofisis untuk ovulasi bulanan.',
      },
    ],
  },
  {
    id: 'f-tuba-fallopi-kanan-vs-kiri',
    title: 'Tuba Fallopi Kanan vs Tuba Fallopi Kiri',
    category: 'Saluran Penangkap Oosit & Lokasi Fertilisasi',
    leftOrganId: 'f-tuba-fallopi-kanan',
    rightOrganId: 'f-tuba-fallopi-kiri',
    summary:
      'Sepasang saluran oviduk bilateral di tepi bebas atas ligamentum latum (mesosalpinks) yang menghubungkan rongga peritoneum di dekat ovarium dengan kavum uteri.',
    differences: [
      {
        aspect: 'Empat Segmen Anatomis Berurutan',
        leftNote: 'Fimbriae & Infundibulum kanan -> Ampulla kanan -> Isthmus kanan -> Kornu uteri kanan.',
        rightNote: 'Fimbriae & Infundibulum kiri -> Ampulla kiri -> Isthmus kiri -> Kornu uteri kiri.',
      },
      {
        aspect: 'Anastomosis Vaskular Ganda',
        leftNote: 'Diperdarahi arkus anastomosis antara cabang tuba A. uterina kanan dan A. ovarika kanan.',
        rightNote: 'Diperdarahi arkus anastomosis antara cabang tuba A. uterina kiri dan A. ovarika kiri.',
      },
    ],
  },
  {
    id: 'f-paru-kanan-vs-kiri',
    title: 'Paru-Paru Kanan (3 Lobus) vs Paru-Paru Kiri (2 Lobus)',
    category: 'Asimetri Lobus & Pohon Bronkial Toraks Perempuan',
    leftOrganId: 'f-paru-kanan',
    rightOrganId: 'f-paru-kiri',
    summary:
      'Perbedaan morfologi klasik antara paru kanan berlobus tiga dan paru kiri berlobus dua yang memiliki takik jantung (cardiac notch) serta lingula.',
    differences: [
      {
        aspect: 'Pembagian Lobus & Fisura',
        leftNote: '3 Lobus (Superior, Medius, Inferior) dipisahkan oleh fisura oblik dan fisura horizontal.',
        rightNote: '2 Lobus (Superior termasuk Lingula, serta Inferior) dipisahkan oleh satu fisura oblik.',
      },
      {
        aspect: 'Geometri Bronkus Utama',
        leftNote: 'Bronkus utama kanan lebih lebar, lebih pendek (~2,5 cm), dan lebih vertikal.',
        rightNote: 'Bronkus utama kiri lebih ramping, lebih panjang (~4,5 cm), dan melintas di bawah arkus aorta.',
      },
    ],
  },
  {
    id: 'f-ginjal-kanan-vs-kiri',
    title: 'Ginjal Kanan vs Ginjal Kiri Perempuan',
    category: 'Topografi Retroperitoneal & Pembuluh Renalis',
    leftOrganId: 'f-ginjal-kanan',
    rightOrganId: 'f-ginjal-kiri',
    summary:
      'Perbandingan posisi vertebra T12–L3 vs T11–L2 serta asimetri panjang arteri-vena renalis pada sistem urinaria perempuan.',
    differences: [
      {
        aspect: 'Ketinggian Vertebra',
        leftNote: 'Setinggi T12–L3 (1–2 cm lebih rendah tepat di bawah lobus kanan hati).',
        rightNote: 'Setinggi T11–L2 (sedikit lebih tinggi, berbatasan dengan limpa dan kauda pankreas).',
      },
      {
        aspect: 'Lintasan Pembuluh Darah Hilum',
        leftNote: 'Arteri renalis kanan lebih panjang melintas di belakang IVC; vena renalis kanan pendek.',
        rightNote: 'Vena renalis kiri lebih panjang melintas di depan aorta dan menerima muara V. ovarika kiri.',
      },
    ],
  },
  {
    id: 'f-kgb-aksila-kanan-vs-kiri',
    title: 'KGB Aksila & Drainase Payudara Kanan vs Kiri',
    category: 'Asimetri Trunkus Limfatikus Utama Tubuh',
    leftOrganId: 'f-kgb-aksila-drainase-payudara-kanan',
    rightOrganId: 'f-kgb-aksila-drainase-payudara-kiri',
    summary:
      'Jalur drainase limfatik utama (>75%) dari kelenjar payudara menuju lima tingkat kelenjar getah bening ketiak yang berakhir pada dua duktus limfatikus berbeda.',
    differences: [
      {
        aspect: 'Duktus Pengumpul Akhir',
        leftNote: 'Trunkus subklavius kanan bermuara ke Right Lymphatic Duct (Duktus Limfatikus Dekster).',
        rightNote: 'Trunkus subklavius kiri bermuara ke Ductus Thoracicus menuju angulus venosus kiri.',
      },
      {
        aspect: 'Wilayah Cakupan Drainase',
        leftNote: 'Menerima limfa dari seluruh kuadran lateral-sentral payudara kanan dan lengan kanan.',
        rightNote: 'Menerima limfa dari seluruh kuadran lateral-sentral payudara kiri dan lengan kiri.',
      },
    ],
  },
  {
    id: 'f-labia-mayora-kanan-vs-kiri',
    title: 'Labia Majora Kanan vs Labia Majora Kiri',
    category: 'Simetri Bilateral Struktur Eksternal Vulva',
    leftOrganId: 'f-labia-mayora-kanan',
    rightOrganId: 'f-labia-mayora-kiri',
    summary:
      'Sepasang lipatan kutaneus-adiposa pelindung luar vulva yang menerima ujung distal ligamentum teres uteri kanan dan kiri.',
    differences: [
      {
        aspect: 'Insersi Ligamentum Teres Uteri',
        leftNote: 'Menerima serabut ujung Ligamentum Teres Uteri kanan yang keluar dari kanalis inguinalis kanan.',
        rightNote: 'Menerima serabut ujung Ligamentum Teres Uteri kiri yang keluar dari kanalis inguinalis kiri.',
      },
      {
        aspect: 'Drainase Limfatik Inguinal',
        leftNote: 'Mengalir terutama menuju Kelenjar Getah Bening Inguinalis Superfisialis Kanan.',
        rightNote: 'Mengalir terutama menuju Kelenjar Getah Bening Inguinalis Superfisialis Kiri.',
      },
    ],
  },
  {
    id: 'f-mata-kanan-vs-kiri',
    title: 'Mata Kanan vs Mata Kiri Perempuan',
    category: 'Penglihatan Stereoskopis & Kiasma Optikum',
    leftOrganId: 'f-mata-kanan',
    rightOrganId: 'f-mata-kiri',
    summary:
      'Koordinasi binokular kedua bola mata (kornea, iris, pupil, lensa, retina, dan CN II) untuk persepsi kedalaman tiga dimensi.',
    differences: [
      {
        aspect: 'Dekusasio Serabut Retina di Kiasma Optikum',
        leftNote: 'Serabut hemiretina nasal kanan menyilang ke traktus optikus kiri; serabut temporal tetap di kanan.',
        rightNote: 'Serabut hemiretina nasal kiri menyilang ke traktus optikus kanan; serabut temporal tetap di kiri.',
      },
      {
        aspect: 'Aparatus Lakrimalis Orbita',
        leftNote: 'Kelenjar air mata di superolateral orbita kanan menuju duktus nasolakrimalis kanan.',
        rightNote: 'Kelenjar air mata di superolateral orbita kiri menuju duktus nasolakrimalis kiri.',
      },
    ],
  },
];
