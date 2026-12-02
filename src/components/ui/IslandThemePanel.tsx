import { Camera, Check, Palette, RotateCcw, X } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { ISLAND_SLOTS, SMALL_ISLAND_THEMES } from '@/worlds/archipelago/config';

export function IslandThemePanel() {
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const isOpen = useWorldStore((s) => s.isThemePanelOpen);
  const focusedIslandSlot = useWorldStore((s) => s.focusedIslandSlot);
  const islandThemes = useWorldStore((s) => s.islandThemes);
  const islandProgress = useWorldStore((s) => s.islandProgress);

  const setThemePanelOpen = useWorldStore((s) => s.setThemePanelOpen);
  const setIslandTheme = useWorldStore((s) => s.setIslandTheme);
  const resetIslandThemes = useWorldStore((s) => s.resetIslandThemes);
  const selectCameraPreset = useWorldStore((s) => s.selectCameraPreset);
  const showToast = useWorldStore((s) => s.showToast);

  if (!isOpen || activeWorldId !== 'archipelago') return null;

  return (
    <div className="pointer-events-none fixed top-20 right-3.5 z-30 flex max-h-[calc(100dvh-13rem)] w-[calc(100vw-1.75rem)] max-w-lg flex-col sm:top-20 sm:right-5">
      <div className="paper-card pointer-events-auto flex flex-col overflow-hidden rounded-3xl">
        {/* Panel Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#DFD5C0]/80 px-4 py-3.5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAE1CF] px-2.5 py-0.5 text-[10px] font-semibold text-[#6D5B49]">
              <Palette className="h-3 w-3 text-[#C87544]" />
              <span>Tùy Biến 4 Đảo Vệ Tinh</span>
            </div>
            <h2 className="mt-1 text-sm font-bold text-[#3E3125] sm:text-base">
              Đổi Theme Từng Hòn Đảo
            </h2>
            <p className="text-[11px] text-[#6E5F50]">
              Cập nhật cảnh quan ngay lập tức và tự động lưu vào trình duyệt.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setThemePanelOpen(false)}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C0] bg-[#EFE8D8] text-[#5D4D3E] transition hover:bg-[#E4DAC5]"
            aria-label="Đóng bảng đổi theme đảo"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 4 Island Rows */}
        <div className="flex flex-col gap-2.5 overflow-y-auto p-3.5">
          {ISLAND_SLOTS.map((slot) => {
            const currentThemeId = islandThemes[slot.id];
            const isFocused = focusedIslandSlot === slot.id;

            return (
              <div
                key={slot.id}
                className={`rounded-2xl border p-2.5 transition ${
                  isFocused
                    ? 'border-[#C87544] bg-[#FBF7EE] ring-2 ring-[#C87544]/25'
                    : 'border-[#DFD5C0]/90 bg-[#FBF7EE]/85'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-[#3E3125]">
                      {islandProgress[slot.id].ownerLabel}
                    </span>
                    <span className="rounded-full bg-[#4A3A2B] px-2 py-0.5 text-[10px] font-semibold text-[#F7F3E9]">
                      Tầng {islandProgress[slot.id].floorLevel}
                    </span>
                    <span className="rounded-full bg-[#EFE7D6] px-2 py-0.5 text-[10px] font-medium text-[#766655]">
                      {slot.compassLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => selectCameraPreset(slot.id)}
                    className="flex cursor-pointer items-center gap-1 rounded-full bg-[#ECE4D4] px-2.5 py-0.5 text-[10px] font-semibold text-[#534435] transition hover:bg-[#E2D6BE]"
                  >
                    <Camera className="h-3 w-3" />
                    <span>Xem đảo</span>
                  </button>
                </div>

                {/* 4 Theme Quick Pills */}
                <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {SMALL_ISLAND_THEMES.map((theme) => {
                    const isSelected = currentThemeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          setIslandTheme(slot.id, theme.id);
                          showToast(
                            `${slot.label} → Theme ${theme.name}`,
                            theme.subtitle,
                          );
                        }}
                        className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
                          isSelected
                            ? 'border-[#4A3A2B] bg-[#4A3A2B] text-[#F7F3E9] shadow-xs'
                            : 'border-[#DFD5C0] bg-[#F5EFE2] text-[#4E3F31] hover:bg-[#ECE2CE]'
                        }`}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ background: theme.accentColor }}
                        />
                        <span className="truncate">{theme.shortName}</span>
                        {isSelected && <Check className="h-3 w-3 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Panel Footer */}
        <div className="flex items-center justify-between border-t border-[#DFD5C0]/80 bg-[#F2EBDC]/70 px-4 py-2.5">
          <button
            type="button"
            onClick={() => {
              resetIslandThemes();
              showToast('Đã khôi phục theme mặc định', 'Đảo 1–4 trở về Nhật Bản, La Mã, Hobbit, Bình Yên.');
            }}
            className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#6E5F50] transition hover:text-[#3E3125]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Đặt lại mặc định</span>
          </button>

          <button
            type="button"
            onClick={() => setThemePanelOpen(false)}
            className="cursor-pointer rounded-full bg-[#6E9375] px-3.5 py-1 text-[11px] font-semibold text-[#FBF8F1] transition hover:bg-[#5E8265]"
          >
            Xong
          </button>
        </div>
      </div>
    </div>
  );
}
