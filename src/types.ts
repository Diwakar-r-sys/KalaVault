export const ADMIN_EMAIL = 'ramsitapowerofgod2222@gmail.com';

export const SCHEMA_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 120,
  URL_MIN: 8,
  URL_MAX: 1000,
  IMAGE_DATA_MAX: 300000,
} as const;

export interface SkillRecord {
  id: string;
  name: string;
  imageUrl?: string;
  videoUrl: string;
  zipUrl: string;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
