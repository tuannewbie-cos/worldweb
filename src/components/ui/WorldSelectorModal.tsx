import { Check, Lock, Sparkles, X } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { WORLDS_REGISTRY } from '@/worlds/registry';

export function WorldSelectorModal() {
  const isOpen = useWorldStore((s) => s.isWorldModalOpen);
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const setWorldModalOpen = useWorldStore((s) => s.setWorldModalOpen);
  const setActiveWorldId = useWorldStore((s) => s.setActiveWorldId);
  const showToast = useWorldStore((s) => s.showToast);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E241B]/35 p-4 backdrop-blur-[3px]"
      onClick={() => setWorldModalOpen(false)}
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        className="paper-card w-full max-w-2xl rounded-3xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAE1CF] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D5B49]">
              <Sparkles className="h-3 w-3 text-[#D98B5F]" />
              <span>Không gian Ấm Trần Ca · WorldWeb</span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-[#3E3125] sm:text-xl">
              Chọn Thế Giới Của Bạn
            </h2>
            <p className="mt-0.5 text-xs text-[#6E5F50]">
              Mỗi thế giới mang bầu trời, ánh sáng và không gian thư giãn riêng biệt.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setWorldModalOpen(false)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C0] bg-[#EFE8D8] text-[#5D4D3E] transition hover:bg-[#E4DAC5]"
            aria-label="Đóng cửa sổ chọn thế giới"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {WORLDS_REGISTRY.map((world) => {
            const isLocked = world.status === 'locked';
            const isActive = activeWorldId === world.id;

            return (
              <button
                key={world.id}
                type="button"
                onClick={() => {
                  if (isLocked) {
                    showToast(
                      `${world.name} — Sắp ra mắt`,
                      'Thế giới mới đang được chuẩn bị cho Phase 2.',
                    );
                    return;
                  }
                  setActiveWorldId(world.id);
                  setWorldModalOpen(false);
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                  isActive
                    ? 'border-[#6E9375] bg-[#FAF6EE] ring-2 ring-[#6E9375]/35'
                    : isLocked
                      ? 'cursor-not-allowed border-[#DFD5C0] bg-[#F2ECE0]/75 opacity-80'
                      : 'cursor-pointer border-[#DFD5C0] bg-[#FAF6EE] hover:border-[#B9A88C]'
                }`}
              >
                {/* Illustrated Paper-Craft Preview Banner */}
                <div
                  className="relative flex h-24 w-full items-end justify-between p-3"
                  style={{ background: world.previewGradient }}
                >
                  <span className="rounded-full bg-[#F7F3E9]/90 px-2 py-0.5 text-[10px] font-semibold text-[#4A3A2B]">
                    {world.phaseTag}
                  </span>

                  {isLocked ? (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3E3125]/70 text-[#F7F3E9]">
                      <Lock className="h-3.5 w-3.5" />
                    </span>
                  ) : isActive ? (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6E9375] text-[#F7F3E9]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="text-sm font-bold text-[#3E3125]">{world.name}</div>
                  <div className="text-[11px] font-medium text-[#806F5E]">{world.subtitle}</div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#6B5B4B]">
                    {world.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
