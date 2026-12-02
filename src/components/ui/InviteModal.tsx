import { useEffect, useState } from 'react';
import { Check, Copy, RefreshCw, Users, X } from 'lucide-react';
import { useWorldStore } from '@/store/useWorldStore';
import { multiplayerService } from '@/services/multiplayer/mockProvider';
import type { RoomState } from '@/services/multiplayer/types';

export function InviteModal() {
  const isOpen = useWorldStore((s) => s.isInviteModalOpen);
  const activeWorldId = useWorldStore((s) => s.activeWorldId);
  const setInviteModalOpen = useWorldStore((s) => s.setInviteModalOpen);
  const showToast = useWorldStore((s) => s.showToast);

  const [room, setRoom] = useState<RoomState>(() => multiplayerService.getRoomState());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return multiplayerService.subscribe((next) => setRoom(next));
  }, []);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(room.inviteUrl);
      setCopied(true);
      showToast('Đã sao chép link mời', `Mã phòng ${room.roomId} · Tối đa ${room.maxPlayers} người bạn`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Không thể tự động copy', 'Bạn hãy chọn và sao chép trực tiếp đường dẫn trong ô.');
    }
  };

  const handleRefreshCode = () => {
    const updated = multiplayerService.createOrRefreshInvite(activeWorldId);
    setRoom(updated);
    setCopied(false);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E241B]/35 p-4 backdrop-blur-[3px]"
      onClick={() => setInviteModalOpen(false)}
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        className="paper-card w-full max-w-md rounded-3xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAE1CF] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D5B49]">
              <Users className="h-3 w-3 text-[#6E9375]" />
              <span>Chế độ xem trước · Co-op tối đa {room.maxPlayers} bạn</span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-[#3E3125]">
              Mời Bạn Ghé Thăm Đảo
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setInviteModalOpen(false)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD5C0] bg-[#EFE8D8] text-[#5D4D3E] transition hover:bg-[#E4DAC5]"
            aria-label="Đóng cửa sổ mời bạn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#6E5F50]">
          Hiện đang chạy ở <strong>chế độ xem trước cục bộ (Mock Provider)</strong>. Giao diện và
          đường dẫn phòng đã sẵn sàng để kết nối đồng bộ thời gian thực cho 4–5 người bạn ở Phase 4.
        </p>

        {/* Room Code & Invite Link */}
        <div className="mt-4 rounded-2xl border border-[#DFD5C0] bg-[#FAF6EE] p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#766655]">Mã phòng hiện tại</span>
            <div className="flex items-center gap-1.5">
              <span className="rounded-lg bg-[#EAE1CF] px-2 py-0.5 font-mono font-bold text-[#3E3125]">
                {room.roomId}
              </span>
              <button
                type="button"
                onClick={handleRefreshCode}
                title="Tạo mã phòng mới"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-[#DFD5C0] text-[#6D5B49] hover:bg-[#EFE8D8]"
              >
                <RefreshCw className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={room.inviteUrl}
              className="w-full rounded-xl border border-[#DFD5C0] bg-[#F3EDE0] px-3 py-2 text-xs text-[#4A3A2B] outline-none"
            />
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#4A3A2B] px-3.5 py-2 text-xs font-semibold text-[#F7F3E9] transition hover:bg-[#3A2D21] active:scale-95"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Đã copy' : 'Sao chép'}</span>
            </button>
          </div>
        </div>

        {/* Player Slots (1/5) */}
        <div className="mt-4">
          <div className="text-xs font-semibold text-[#5D4D3E]">
            Thành viên trên đảo ({room.players.length}/{room.maxPlayers})
          </div>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {Array.from({ length: room.maxPlayers }).map((_, idx) => {
              const player = room.players[idx];
              return (
                <div
                  key={idx}
                  className={`flex flex-col items-center rounded-xl border p-2 text-center ${
                    player
                      ? 'border-[#D5C7AE] bg-[#FAF6EE]'
                      : 'border-dashed border-[#D9CEB8] bg-[#F3ECE0]/60'
                  }`}
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-[#FAF6EE]"
                    style={{ backgroundColor: player ? player.avatarColor : '#D5C9B4' }}
                  >
                    {player ? 'B' : '+'}
                  </div>
                  <span className="mt-1 truncate text-[10px] font-medium text-[#5D4D3E]">
                    {player ? 'Bạn' : 'Trống'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
