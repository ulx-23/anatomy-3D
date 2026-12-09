import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, FileBox, RefreshCw } from 'lucide-react';

interface ModelErrorBoundaryProps {
  modelPath: string;
  expectedFileName?: string;
  license?: string;
  onRetry?: () => void;
  children: ReactNode;
}

interface ModelErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ModelErrorBoundary extends Component<ModelErrorBoundaryProps, ModelErrorBoundaryState> {
  state: ModelErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ModelErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Gagal memuat berkas model 3D GLB.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Anatomy3D] Gagal memuat aset GLB:', error, info);
  }

  componentDidUpdate(prevProps: ModelErrorBoundaryProps) {
    if (prevProps.modelPath !== this.props.modelPath && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onRetry?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const fileName = this.props.expectedFileName || this.props.modelPath.split('/').pop() || 'model.glb';

    return (
      <div className="flex h-full w-full items-center justify-center bg-[#0D1724] p-6 text-white">
        <div className="max-w-md rounded-2xl border border-white/15 bg-[#101C2C] p-6 text-center shadow-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-white">Model 3D Tidak Dapat Dimuat</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Sistem viewer 3D siap merender model GLB/GLTF, namun berkas aset saat ini belum ditemukan atau gagal
            diunduh oleh peramban.
          </p>

          <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-3.5 text-left text-xs text-slate-300 space-y-1.5">
            <div className="flex items-center gap-2 font-medium text-[#93C5FD]">
              <FileBox className="h-4 w-4 shrink-0" />
              <span>Konfigurasi Aset yang Diperlukan</span>
            </div>
            <p>
              Path: <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">public{this.props.modelPath}</code>
            </p>
            <p>
              Nama Berkas: <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">{fileName}</code>
            </p>
            {this.props.license && <p>Lisensi Aset: {this.props.license}</p>}
          </div>

          <button
            type="button"
            onClick={this.handleReset}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1976D2] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#135CA8] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Coba Muat Ulang Model</span>
          </button>
        </div>
      </div>
    );
  }
}
