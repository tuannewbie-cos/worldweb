import type { MultiplayerProvider, RoomState } from './types';

export const MAX_ROOM_PLAYERS = 5;

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `WW-${suffix}`;
}

function buildInviteUrl(roomId: string): string {
  if (typeof window === 'undefined') {
    return `https://worldweb.app/?room=${roomId}`;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('room', roomId);
  return url.toString();
}

function readInitialRoomCode(): string {
  if (typeof window === 'undefined') return generateRoomCode();
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('room');
  if (fromQuery && /^[A-Z0-9-]{4,12}$/i.test(fromQuery)) {
    return fromQuery.toUpperCase();
  }
  return generateRoomCode();
}

class MockMultiplayerProvider implements MultiplayerProvider {
  public readonly mode = 'preview-local' as const;
  private state: RoomState;
  private listeners = new Set<(state: RoomState) => void>();

  constructor() {
    const roomId = readInitialRoomCode();
    this.state = {
      roomId,
      worldId: 'island-meadow',
      maxPlayers: MAX_ROOM_PLAYERS,
      inviteUrl: buildInviteUrl(roomId),
      mode: 'preview-local',
      players: [
        {
          id: 'local-host',
          displayName: 'Bạn (Chủ đảo)',
          avatarColor: '#D98B5F',
          isHost: true,
          status: 'online',
          position: [0, 0.8, 0],
        },
      ],
    };
  }

  public getRoomState(): RoomState {
    return this.state;
  }

  public createOrRefreshInvite(worldId: string): RoomState {
    const roomId = generateRoomCode();
    this.state = {
      ...this.state,
      roomId,
      worldId,
      inviteUrl: buildInviteUrl(roomId),
    };
    this.emit();
    return this.state;
  }

  public subscribe(listener: (state: RoomState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}

export const multiplayerService: MultiplayerProvider = new MockMultiplayerProvider();
