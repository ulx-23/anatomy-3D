import { useEffect } from 'react';
import { Eye, MousePointerClick, Move3d, Scissors, Tag, X, ZoomIn } from 'lucide-react';

interface ViewerGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function ViewerGuideModal({ open, onClose }: ViewerGuideModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const guides = [
    {
      icon: Move3d,
      title: 'Putar 360° & 6 Sudut Pandang Anatomi',
      desc: 'Tahan klik kiri mouse atau usap satu jari untuk memutar model, atau pilih tombol Depan, Belakang, Kiri, Kanan, Atas (Superior), dan Bawah (Inferior).',
    },
    {
      icon: ZoomIn,
      title: 'Perbesar, Perkecil & Geser (Pan)',
      desc: 'Gunakan scroll mouse / cubit dua jari untuk zoom, dan tahan klik kanan mouse / geser dua jari untuk memindahkan titik fokus kamera.',
    },
    {
      icon: MousePointerClick,
      title: 'Pilih Organ & Studio Organ Individual',
      desc: 'Klik langsung objek 3D untuk menyalakan highlight. Aktifkan mode "Organ Individual" untuk mengamati model organ tunggal beresolusi struktur internal tinggi.',
    },
    {
      icon: Scissors,
      title: 'Bedah 3D: Exploded View & Cross-Section',
      desc: 'Buka menu "Bedah 3D" untuk mengurai bagian organ secara radial (Exploded Anatomy) atau memotong irisan penampang Sagital, Aksial, dan Koronal.',
    },
    {
      icon: Tag,
      title: 'Label Spasial 3D & Pohon Sub-Struktur',
      desc: 'Aktifkan "Label 3D" untuk menampilkan pin penunjuk struktur, atau klik bagian di Pohon Hierarki (panel kanan) untuk menyorot maupun menyembunyikan sub-mesh tertentu.',
    },
    {
      icon: Eye,
      title: 'Kontrol Mandiri 11 Sistem Tubuh',
      desc: 'Pada mode Tubuh Manusia Utuh, centang atau matikan kombinasi dari ke-11 sistem tubuh secara terpisah untuk mempelajari hubungan spasial lintas sistem.',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-guide-title"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-[#101C2C]/70 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1976D2]">
              Panduan Atlas Ilmiah 3D
            </span>
            <h3 id="viewer-guide-title" className="text-lg font-bold text-[#101C2C]">
              Cara Menggunakan Anatomy 3D Explorer
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 max-h-[65vh] overflow-y-auto pr-1 custom-scrollbar">
          {guides.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5 rounded-xl bg-[#F4F7FA] p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1976D2] text-white">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#101C2C]">{title}</h4>
                <p className="mt-0.5 text-xs leading-relaxed text-[#586A80]">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#1976D2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
          >
            Mengerti, Mulai Eksplorasi
          </button>
        </div>
      </div>
    </div>
  );
}
