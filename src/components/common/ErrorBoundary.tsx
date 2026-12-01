import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertOctagon, RefreshCw, Home, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: true, // Luôn hiển thị chi tiết lỗi để lập trình viên và người dùng biết chính xác nguyên nhân
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error('Uncaught error in React Component Tree:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private handleClearStorageAndReload = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // ignore
    }
    window.location.href = '/';
  };

  private toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { error, errorInfo, showDetails } = this.state;

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center mx-auto mb-5 shadow-xs">
              <AlertOctagon className="w-8 h-8" />
            </div>

            <span className="text-[11px] font-black tracking-widest text-rose-600 uppercase bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
              Hệ Thống Gặp Sự Cố
            </span>

            <h1 className="text-2xl font-black text-slate-800 tracking-tight mt-3 mb-2">
              Đã Xảy Ra Lỗi Bất Thường
            </h1>

            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              Ứng dụng vừa gặp một ngoại lệ không mong muốn trong quá trình kết xuất giao diện. Dữ liệu của bạn được bảo toàn an toàn trên máy chủ.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-6">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Tải Lại Ứng Dụng
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm border border-slate-200 transition-all cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Về Trang Chủ
              </button>

              <button
                type="button"
                onClick={this.handleClearStorageAndReload}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-all cursor-pointer"
                title="Xóa cache và dữ liệu đăng nhập cũ"
              >
                Xóa Bộ Nhớ Cache & Đặt Lại
              </button>
            </div>

            {/* Chi tiết kỹ thuật (Collapsible Stack Trace) */}
            {error && (
              <div className="border-t border-slate-100 pt-4 text-left">
                <button
                  type="button"
                  onClick={this.toggleDetails}
                  className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors py-1"
                >
                  <span>Chi tiết kỹ thuật (Dành cho nhà phát triển)</span>
                  {showDetails ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showDetails && (
                  <div className="mt-3 p-3.5 bg-slate-900 text-slate-200 rounded-xl text-[11px] font-mono leading-relaxed space-y-2 border border-slate-800">
                    <div className="p-2 bg-rose-950/60 border border-rose-800/60 rounded-lg text-rose-300 font-bold select-all break-words">
                      {error.name}: {error.message}
                    </div>
                    {errorInfo?.componentStack && (
                      <div className="max-h-40 overflow-y-auto overflow-x-auto pr-1">
                        <pre className="text-slate-400 whitespace-pre-wrap text-[10px]">
                          {errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
