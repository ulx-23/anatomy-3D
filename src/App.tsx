import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ScrollToTop, MainLayout } from './components/layout/MainLayout';
import { ToastProvider } from './components/ui/ToastContext';
import { AnatomyModelProvider } from './context/AnatomyModelContext';
import { AnatomyModelPickerModal } from './components/anatomy/AnatomyModelSelectorCards';
import { MALE_ORGANS, FEMALE_ORGANS } from './data/anatomyRepository';
import { LandingPage } from './pages/LandingPage';
import { HomePage } from './pages/HomePage';
import { MaterialsPage } from './pages/MaterialsPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { OrganDetailPage } from './pages/OrganDetailPage';
import { SystemDetailPage } from './pages/SystemDetailPage';
import { SearchPage } from './pages/SearchPage';
import { QuizPage } from './pages/QuizPage';
import { QuizResultPage } from './pages/QuizResultPage';
import { AboutPage } from './pages/AboutPage';

function NotFoundPage() {
  return (
    <MainLayout>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-sm font-bold uppercase tracking-wider text-[#1976D2]">Halaman 404</p>
        <h1 className="mt-2 text-2xl font-bold text-[#101C2C]">Halaman Tidak Ditemukan</h1>
        <p className="mt-2 text-sm text-[#586A80]">
          Alamat halaman yang Anda akses tidak terdaftar pada aplikasi ANATOMY 3D.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/beranda"
            className="rounded-xl bg-[#1976D2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#135CA8] transition-colors"
          >
            Kembali ke Beranda
          </Link>
          <Link
            to="/explorer"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#101C2C]"
          >
            Buka 3D Explorer
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AnatomyModelProvider>
          <ScrollToTop />
          <AnatomyModelPickerModal
            maleCount={MALE_ORGANS.length}
            femaleCount={FEMALE_ORGANS.length}
          />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/beranda" element={<HomePage />} />
            <Route path="/materi" element={<MaterialsPage />} />
            <Route path="/explorer" element={<ExplorerPage />} />
            <Route path="/organ/:organId" element={<OrganDetailPage />} />
            <Route path="/sistem/:systemSlug" element={<SystemDetailPage />} />
            <Route path="/pencarian" element={<SearchPage />} />
            <Route path="/kuis" element={<QuizPage />} />
            <Route path="/kuis/hasil" element={<QuizResultPage />} />
            <Route path="/tentang" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnatomyModelProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
