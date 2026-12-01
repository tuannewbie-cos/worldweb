export type PetStage = 'empty' | 'seed' | 'sprout' | 'baby' | 'grown';

export type PetSpeciesId = 'leaf-fox' | 'cloud-cat' | 'stream-turtle' | 'petal-bird';

export interface PetEntity {
  id: string;
  speciesId: PetSpeciesId;
  nickname: string;
  stage: Exclude<PetStage, 'empty'>;
  plantedAt: number;
  happiness: number; // 0..100
  growthProgress: number; // 0..100
}

export interface PetSlot {
  id: string;
  worldId: string;
  label: string;
  position: [number, number, number];
  rotationY: number;
  stage: PetStage;
  pet: PetEntity | null;
}
