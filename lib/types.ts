export type Species = "dog" | "cat" | "rabbit";
export type Part2State = "needs_part1" | "locked" | "open" | "complete";

export type SlotDef = { slot: number; label: string; hint: string };
export type AppConfig = {
  species: Species[];
  breeds: Record<Species, string[]>;
  other: string;
  part2DelayDays: number;
  maxPets: number;
  parts: { 1: SlotDef[]; 2: SlotDef[] };
};

export type PhotoView = { slot: number; url: string; thumbUrl: string; uploadedAt: string; takenAt: string | null };

export type PetView = {
  id: string;
  species: Species;
  breed: string;
  breedNote: string;
  createdAt: string;
  canEdit: boolean;
  part1: PhotoView[];
  part2: PhotoView[];
  part1Count: number;
  part2Count: number;
  part1Complete: boolean;
  complete: boolean;
  part2State: Part2State;
  part2UnlockAt: string | null;
};

export type Contributor = { id: string; name: string; mobile: string };

/* ---- admin ---- */
export type Thumb = { slot: number; thumbUrl: string };
export type AdminPetRow = {
  id: string;
  species: Species;
  breed: string;
  breedNote: string;
  breedLabel: string;
  owner: Contributor;
  createdAt: string;
  adminUnlocked: boolean;
  part1Thumbs: Thumb[];
  part2Thumbs: Thumb[];
  part1Count: number;
  part2Count: number;
  part1Complete: boolean;
  complete: boolean;
  part2State: Part2State;
  part2UnlockAt: string | null;
};
export type AdminUserRow = {
  id: string;
  name: string;
  mobile: string;
  joinedAt: string;
  petCount: number;
  part1Done: number;
  part2Done: number;
  allComplete: boolean;
  pets: { id: string; species: Species; breedLabel: string; part1Count: number; part2Count: number; part2State: Part2State; part2UnlockAt: string | null; complete: boolean }[];
};
export type Page<T> = { items: T[]; page: number; pages: number; total: number; limit: number };
export type Summary = {
  contributors: number;
  pets: number;
  part1Complete: number;
  complete: number;
  photos: number;
  part2DelayDays: number;
  bySpecies: Record<Species, { target: number; total: number; part1Complete: number; complete: number }>;
  breeds: { species: Species; breed: string; total: number; complete: number }[];
};
export type AdminSlot = { slot: number; label: string; photo: PhotoView | null };
export type AdminPetDetail = AdminPetRow & { part1: AdminSlot[]; part2: AdminSlot[]; part1CompletedAt: string | null };
