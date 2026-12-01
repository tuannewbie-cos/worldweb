export interface PlayerPresence {
  id: string;
  displayName: string;
  avatarColor: string;
  isHost: boolean;
  status: 'online' | 'idle';
  position: [number, number, number];
}

export interface RoomState {
  roomId: string;
  worldId: string;
  maxPlayers: number;
  players: PlayerPresence[];
  inviteUrl: string;
  mode: 'preview-local' | 'realtime';
}

export interface MultiplayerProvider {
  readonly mode: 'preview-local' | 'realtime';
  getRoomState: () => RoomState;
  createOrRefreshInvite: (worldId: string) => RoomState;
  subscribe: (listener: (state: RoomState) => void) => () => void;
}
