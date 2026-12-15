import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { BrandLogo } from './Navbar';
import { getSystemsForModel } from '../../data/anatomyRepository';
import { useAnatomyModel } from '../../context/AnatomyModelContext';

export function Footer() {
  const { activeModel } = useAnatomyModel();
  const systems = getSystemsForModel(activeModel);
  return (
    <footer className="border-t border-slate-200 bg-[#101C2C] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Thesis Info */}
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300/90">
              Media Pembelajaran Anatomi Tubuh Manusia Berbasis Website dengan Visualisasi 3D Interaktif.
              Dirancang untuk membantu masyarakat umum memahami struktur dan fungsi sistem organ manusia secara
              visual, akurat, dan mudah diakses.
            </p>
            <div className="mt-5 inline-flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-[#60A5FA] shrink-0 mt-0.5" />
              <span>
                Aplikasi ini merupakan sarana edukasi anatomi masyarakat umum dan tidak menggantikan konsultasi atau
                diagnosis medis profesional.
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">Navigasi Aplikasi</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/beranda" className="hover:text-[#60A5FA] transition-colors">
                  Beranda Pembelajaran
                </Link>
              </li>
              <li>
                <Link to="/explorer" className="hover:text-[#60A5FA] transition-colors">
                  Anatomy 3D Explorer
                </Link>
              </li>
              <li>
                <Link to="/materi" className="hover:text-[#60A5FA] transition-colors">
                  Katalog Materi Anatomi
                </Link>
              </li>
              <li>
                <Link to="/pencarian" className="hover:text-[#60A5FA] transition-colors">
                  Pencarian Organ 3D
                </Link>
              </li>
              <li>
                <Link to="/kuis" className="hover:text-[#60A5FA] transition-colors">
                  Kuis Evaluasi Anatomi
                </Link>
              </li>
              <li>
                <Link to="/tentang" className="hover:text-[#60A5FA] transition-colors">
                  Tentang & Referensi Ilmiah
                </Link>
              </li>
            </ul>
          </div>

          {/* Organ Systems */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white uppercase">
              Sistem Organ ({activeModel === 'female' ? 'Female' : 'Male'})
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              {systems.map((sys) => (
                <li key={sys.id}>
                  <Link to={`/sistem/${sys.slug}`} className="hover:text-[#60A5FA] transition-colors">
                    {sys.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ANATOMY 3D – Explore The Human Body. Hak cipta materi edukasi dilindungi.</p>
          <p>
            Aset Model 3D Ilmiah: BodyParts3D © DBCLS (CC BY-SA 2.1 JP) • NIH HuBMAP HRA (CC BY 4.0) • Z-Anatomy (CC BY-SA 4.0)
          </p>
        </div>
      </div>
    </footer>
  );
}
