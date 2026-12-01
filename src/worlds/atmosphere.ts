import * as THREE from 'three';
import type {
  InterpolatedAtmosphere,
  TimePeriodId,
  TimePeriodMeta,
  WorldDefinition,
} from '@/types/world';

export const TIME_PERIODS: TimePeriodMeta[] = [
  {
    id: 'morning',
    label: 'Sáng',
    badgeText: 'Sáng Trong',
    defaultHour: 8.25,
    description: 'Nắng sớm dịu nhẹ rọi qua tán anh đào và mặt suối trong vắt.',
  },
  {
    id: 'noon',
    label: 'Trưa',
    badgeText: 'Nắng Trưa',
    defaultHour: 12.5,
    description: 'Trời xanh mây trắng, gió mát lướt qua quán trà và bờ thác.',
  },
  {
    id: 'evening',
    label: 'Chiều',
    badgeText: 'Hoàng Hôn',
    defaultHour: 17.5,
    description: 'Ánh chiều mật ong nhuộm hồng chân trời, đèn quán trà bắt đầu sáng.',
  },
  {
    id: 'night',
    label: 'Đêm',
    badgeText: 'Đêm Yên Tĩnh',
    defaultHour: 22.0,
    description: 'Đom đóm bay quanh bờ suối dưới bầu trời sao dịu êm.',
  },
];

export function getTimePeriodFromHour(hours: number): TimePeriodId {
  const h = ((hours % 24) + 24) % 24;
  if (h >= 5.5 && h < 11.2) return 'morning';
  if (h >= 11.2 && h < 16.0) return 'noon';
  if (h >= 16.0 && h < 19.5) return 'evening';
  return 'night';
}

export function getTimePeriodMeta(hours: number): TimePeriodMeta {
  const id = getTimePeriodFromHour(hours);
  return TIME_PERIODS.find((p) => p.id === id) ?? TIME_PERIODS[0];
}

export function formatVirtualClock(hours: number): string {
  const normalized = ((hours % 24) + 24) % 24;
  const hh = Math.floor(normalized);
  const mm = Math.floor((normalized - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

const colorA = new THREE.Color();
const colorB = new THREE.Color();
const rainTintSky = new THREE.Color('#6F8294');
const rainTintFog = new THREE.Color('#8A9AA8');
const rainTintNight = new THREE.Color('#1B2436');

function lerpHex(hexA: string, hexB: string, t: number): string {
  colorA.set(hexA);
  colorB.set(hexB);
  return `#${colorA.lerp(colorB, t).getHexString()}`;
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function getInterpolatedAtmosphere(
  world: WorldDefinition,
  hours: number,
  isRaining: boolean,
): InterpolatedAtmosphere {
  const h = ((hours % 24) + 24) % 24;
  const frames = world.atmosphereKeyframes;

  let prev = frames[0];
  let next = frames[frames.length - 1];

  for (let i = 0; i < frames.length - 1; i += 1) {
    if (h >= frames[i].hour && h <= frames[i + 1].hour) {
      prev = frames[i];
      next = frames[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, next.hour - prev.hour);
  const rawT = Math.min(1, Math.max(0, (h - prev.hour) / span));
  const t = rawT * rawT * (3 - 2 * rawT);

  let skyTop = lerpHex(prev.skyTop, next.skyTop, t);
  let skyBottom = lerpHex(prev.skyBottom, next.skyBottom, t);
  let fogColor = lerpHex(prev.fogColor, next.fogColor, t);
  const sunColor = lerpHex(prev.sunColor, next.sunColor, t);
  let sunIntensity = lerpNum(prev.sunIntensity, next.sunIntensity, t);
  const ambientColor = lerpHex(prev.ambientColor, next.ambientColor, t);
  let ambientIntensity = lerpNum(prev.ambientIntensity, next.ambientIntensity, t);
  const hemisphereSky = lerpHex(prev.hemisphereSky, next.hemisphereSky, t);
  const hemisphereGround = lerpHex(prev.hemisphereGround, next.hemisphereGround, t);
  const lampStrength = lerpNum(prev.lampStrength, next.lampStrength, t);
  const fireflyStrength = lerpNum(prev.fireflyStrength, next.fireflyStrength, t);
  let starOpacity = lerpNum(prev.starOpacity, next.starOpacity, t);

  if (isRaining) {
    const isNightish = lampStrength > 0.7;
    const skyRainTarget = isNightish
      ? `#${rainTintNight.getHexString()}`
      : `#${rainTintSky.getHexString()}`;
    const fogRainTarget = isNightish
      ? `#${rainTintNight.getHexString()}`
      : `#${rainTintFog.getHexString()}`;
    skyTop = lerpHex(skyTop, skyRainTarget, 0.52);
    skyBottom = lerpHex(skyBottom, fogRainTarget, 0.48);
    fogColor = lerpHex(fogColor, fogRainTarget, 0.52);
    sunIntensity *= 0.65;
    ambientIntensity *= 0.92;
    starOpacity *= 0.2;
  }

  const dayAngle = ((h - 6) / 12) * Math.PI;
  const isDay = h >= 5.5 && h <= 18.8;
  const arcAngle = isDay ? dayAngle : ((h - 18) / 12) * Math.PI;
  const clampedSin = Math.max(0.22, Math.sin(Math.max(0.05, Math.min(Math.PI - 0.05, arcAngle))));
  const sunPosition: [number, number, number] = [
    Math.cos(arcAngle) * 18,
    clampedSin * 20,
    isDay ? 10 : -10,
  ];

  return {
    skyTop,
    skyBottom,
    fogColor,
    sunColor,
    sunIntensity,
    ambientColor,
    ambientIntensity,
    hemisphereSky,
    hemisphereGround,
    lampStrength,
    fireflyStrength,
    starOpacity,
    sunPosition,
  };
}
