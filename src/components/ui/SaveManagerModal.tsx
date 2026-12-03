import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Download,
  Gem,
  HardDrive,
  Package,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { useEconomyStore } from '@/features/shop/useEconomyStore';
import { useHeroStore } from '@/features/heroes/store/useHeroStore';
import {
  exportSaveToFile,
  importSaveFromFile,
  saveManager,
  type SaveStatusSnapshot,
} from '@/services/save';

function formatClockHMS(isoString: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

interface InlineFeedback {
  type: 'success' | 'error';
  message: string;
}

export function SaveManagerModal() {
  const isOpen = useWorldStore((s) => s.isSaveModalOpen);
  const isUiHidden = useWorldStore((s) => s.isUiHidden);
  const setSaveModalOpen = useWorldStore((s) => s.setSaveModalOpen);
  const showToast = useWorldStore((s) => s.showToast);

  const wallet = useEconomyStore((s) => s.wallet);
  const inventory = useEconomyStore((s) => s.inventory);
  const heroes = useHeroStore((s) => s.heroes);
  const revealedCount = heroes.filter((h) => h.talentRevealed).length;

  const [status, setStatus] = useState<SaveStatusSnapshot>(() => saveManager.getStatus());
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<InlineFeedback | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => saveManager.subscribeStatus(setStatus), []);

  useEffect(() => {
    if (!isOpen) {
      setConfirmReset(false);
      setFeedback(null);
    }
  }, [isOpen]);

  if (!isOpen || isUiHidden) return null;

  const totalItemUnits = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const lastSavedClock = formatClockHMS(status.lastSavedAt);

  const handleSaveNow = () => {
    const saved = saveManager.saveNow();
    const clock = formatClockHMS(saved.savedAt);
    setConfirmReset(false);
    setFeedback({
      type: 'success',
      message: `Đã lưu tiến trình (v${saved.saveVersion}) thành công lúc ${clock}.`,
    });
    showToast('Đã lưu game thành công', `Phiên bản v${saved.saveVersion} · Đã lưu lúc ${clock}`);
  };

  const handleExport = () => {
    const { filename } = exportSaveToFile();
    setConfirmReset(false);
    setFeedback({ type: 'success', message: `Đã xuất bản sao lưu: ${filename}` });
    showToast('Đã xuất file Save (.json)', filename);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setIsImporting(true);
    try {
      const result = await importSaveFromFile(file);
      if (result.ok) {
        setFeedback({
          type: 'success',
          message: `Khôi phục thành công từ "${file.name}" (v${result.data.saveVersion}). Toàn bộ cảnh 3D và kho đồ đã cập nhật ngay!`,
        });
        showToast(
          'Nhập file Save thành công',
          `Đã khôi phục ${result.data.heroes.roster.length} anh hùng và toàn bộ quần đảo.`,
        );
      } else {
        setFeedback({ type: 'error', message: result.error });
        showToast('Nhập file Save thất bại', result.error);
      }
    } finally {
      setIsImporting(false);
    }
  };

  const handleConfirmReset = () => {
    saveManager.resetAllData();
    setConfirmReset(false);
    setFeedback({
      type: 'success',
      message: 'Đã đặt lại toàn bộ dữ liệu về trạng thái gốc sạch sẽ.',
    });
    showToast(
      'Đã đặt lại dữ liệu gốc',
      'Quần đảo, 4 Tàu Bay, Ví tài nguyên, Túi đồ và Kho Anh Hùng đã về mặc định.',
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E241B]/35 p-4 backdrop-blur-[3px]"
      onClick={() => setSaveModalOpen(false)}
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        className="paper-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAE1CF] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D5B49]">
              <HardDrive className="h-3 w-3 text-[#6E9375]" />
              <span>SaveManager · Phiên bản v{status.saveVersion}</span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-[#3E3125]">Quản Lý Lưu Trữ Game</h2>
          </div>
          <button
            type="button"
            onClick={() => setSaveModalOpen(false)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C0] bg-[#EFE8D8] text-[#5D4D3E] transition hover:bg-[#E4DAC5]"
            aria-label="Đóng cửa sổ lưu game"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#DFD5C0] bg-[#FAF6EE] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[#5D4D3E]">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                status.hasSavedData ? 'bg-[#6E9375]' : 'bg-[#C9B99F]'
              }`}
            />
            {lastSavedClock ? (
              <span className="font-medium tabular-nums">
                Đã tự động lưu lúc <strong className="text-[#3E3125]">{lastSavedClock}</strong>
              </span>
            ) : (
              <span className="font-medium text-[#766655]">
                Chưa có bản lưu cục bộ (đang dùng dữ liệu mặc định)
              </span>
            )}
          </div>
          <span className="rounded-lg bg-[#EFE7D6] px-2 py-0.5 font-mono text-[11px] font-bold text-[#5B4938]">
            v{status.saveVersion}
          </span>
        </div>

        <div className="mt-4">
          <div className="text-[11px] font-semibold tracking-wide text-[#766655] uppercase">
            Tóm tắt dữ liệu hiện tại
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <SummaryTile
              icon={<Sparkles className="h-3.5 w-3.5 text-[#A562D8]" />}
              label="Anh hùng"
              value={`${heroes.length}`}
              sub={`${revealedCount} đã giám định`}
            />
            <SummaryTile
              icon={<Coins className="h-3.5 w-3.5 text-[#C7852B]" />}
              label="Vàng"
              value={wallet.gold.toLocaleString('vi-VN')}
              sub="Ví tài nguyên"
            />
            <SummaryTile
              icon={<Gem className="h-3.5 w-3.5 text-[#4E89B8]" />}
              label="Tinh Thể"
              value={wallet.gems.toLocaleString('vi-VN')}
              sub="Ví tài nguyên"
            />
            <SummaryTile
              icon={<Package className="h-3.5 w-3.5 text-[#6E9375]" />}
              label="Túi đồ"
              value={`${totalItemUnits}`}
              sub={`${inventory.length} loại`}
            />
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`mt-4 flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed ${
              feedback.type === 'success'
                ? 'border-[#B8D0BC] bg-[#EDF5EE] text-[#2F5235]'
                : 'border-[#E2B5AE] bg-[#FDF1EE] text-[#8E2F24]'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4E8357]" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C24536]" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => void handleFileChange(e)}
          className="hidden"
          aria-label="Chọn file Save định dạng JSON"
        />

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleSaveNow}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#4A3A2B] px-4 py-2.5 text-xs font-semibold text-[#F7F3E9] shadow-sm transition hover:bg-[#3A2D21] active:scale-[0.98]"
          >
            <Save className="h-4 w-4" />
            <span>Lưu ngay</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#D4C6AC] bg-[#FAF6EE] px-4 py-2.5 text-xs font-semibold text-[#3E3125] transition hover:bg-[#EFE7D6] active:scale-[0.98]"
          >
            <Download className="h-4 w-4 text-[#6E9375]" />
            <span>Xuất file Save (.json)</span>
          </button>

          <button
            type="button"
            disabled={isImporting}
            onClick={() => {
              setConfirmReset(false);
              fileInputRef.current?.click();
            }}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#D4C6AC] bg-[#FAF6EE] px-4 py-2.5 text-xs font-semibold text-[#3E3125] transition hover:bg-[#EFE7D6] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload className="h-4 w-4 text-[#568198]" />
            <span>{isImporting ? 'Đang nhập file...' : 'Nhập file Save (.json)'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setConfirmReset((prev) => !prev);
            }}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#E1B4AA] bg-[#FCF0ED] px-4 py-2.5 text-xs font-semibold text-[#9C3326] transition hover:bg-[#F8E2DC] active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Đặt lại dữ liệu gốc</span>
          </button>
        </div>

        {confirmReset && (
          <div className="mt-3.5 rounded-2xl border border-[#DE9F92] bg-[#FDF1EE] p-3.5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B83A2B]" />
              <div className="flex-1 text-xs leading-relaxed text-[#6E261D]">
                <div className="font-bold text-[#8E2A1E]">
                  Xác nhận đặt lại toàn bộ dữ liệu về mặc định?
                </div>
                <p className="mt-0.5 text-[11px] text-[#853C33]">
                  Hành động này sẽ xóa bản lưu cục bộ, đưa theme 4 đảo, mốc tàu bay, ví tài nguyên,
                  túi đồ và kho anh hùng về trạng thái ban đầu. Hãy xuất file .json trước nếu muốn
                  sao lưu.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="cursor-pointer rounded-xl bg-[#B83A2B] px-3.5 py-1.5 text-xs font-semibold text-[#FFF8F5] transition hover:bg-[#9D2E21] active:scale-95"
                  >
                    Xác nhận đặt lại
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer rounded-xl border border-[#D8C5B8] bg-[#FAF6EE] px-3.5 py-1.5 text-xs font-semibold text-[#4A3A2B] transition hover:bg-[#EFE7D6]"
                  >
                    Hủy bỏ
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <p className="mt-4 text-[11px] leading-relaxed text-[#857463]">
          Dữ liệu tự động lưu thông minh (debounce) mỗi khi bạn đổi đảo, tàu bay, mua vật phẩm,
          giám định/thăng sao hoặc dán ảnh Anh Hùng, và lưu bổ sung trước khi tải lại trang.
        </p>
      </div>
    </div>
  );
}

interface SummaryTileProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}

function SummaryTile({ icon, label, value, sub }: SummaryTileProps) {
  return (
    <div className="rounded-2xl border border-[#DFD5C0] bg-[#FAF6EE] px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#766655]">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1 text-sm font-bold tabular-nums text-[#3E3125]">{value}</div>
      <div className="text-[10px] text-[#8D7D6C]">{sub}</div>
    </div>
  );
}
