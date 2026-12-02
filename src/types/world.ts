import type { IslandFloorLevel, IslandThemeId, PlayerIslandId } from './game';

export type TimePeriodId = 'morning' | 'noon' | 'evening' | 'night';

export type IslandSlotId = PlayerIslandId;

export type SmallIslandThemeId = IslandThemeId;

export interface IslandProgressMeta {
  ownerLabel: string;
  floorLevel: IslandFloorLevel;
}

export type CameraPresetId =
  | 'overview'
  | 'lobby'
  | IslandSlotId
  | 'airship'
  | 'teahouse'
  | 'waterfall'
  | 'pets';

export type WorldStatus = 'unlocked' | 'locked';

export interface Vec3Tuple {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface CameraLimits {
  minDistance: number;
  maxDistance: number;
}

export interface TimeKeyframe {
  hour: number;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  sunColor: string;
  sunIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  hemisphereSky: string;
  hemisphereGround: string;
  lampStrength: number;
  fireflyStrength: number;
  starOpacity: number;
}

export interface InterpolatedAtmosphere {
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  sunColor: string;
  sunIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  hemisphereSky: string;
  hemisphereGround: string;
  lampStrength: number;
  fireflyStrength: number;
  starOpacity: number;
  sunPosition: [number, number, number];
}

export interface TimePeriodMeta {
  id: TimePeriodId;
  label: string;
  badgeText: string;
  defaultHour: number;
  description: string;
}

export interface WorldDefinition {
  id: string;
  name: string;
  subtitle: string;
  status: WorldStatus;
  phaseTag: string;
  previewGradient: string;
  accentColor: string;
  description: string;
  interactionHint: string;
  moodByPeriod: Record<TimePeriodId, string>;
  cameraLimits: CameraLimits;
  cameraPresets: CameraPreset[];
  atmosphereKeyframes: TimeKeyframe[];
}

export interface ToastNotice {
  id: number;
  title: string;
  detail?: string;
}
