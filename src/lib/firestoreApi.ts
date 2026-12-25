import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { SCHEMA_LIMITS, SkillRecord } from '../types';
import { isValidHttpUrl } from './videoUtils';
import { makeSafeId } from './utils';

export interface SaveSkillPayload {
  name: string;
  imageUrl?: string;
  videoUrl: string;
  zipUrl: string;
}

function isValidImageValue(val: string): boolean {
  if (!val) return true;
  if (val.length > SCHEMA_LIMITS.IMAGE_DATA_MAX) return false;
  return (
    /^https?:\/\/.+/i.test(val) ||
    /^data:image\/(jpeg|jpg|png|webp);base64,.+/i.test(val)
  );
}

function validatePayload(payload: SaveSkillPayload): SaveSkillPayload {
  const name = payload.name.trim().slice(0, SCHEMA_LIMITS.NAME_MAX);
  const imageUrl = (payload.imageUrl || '').trim();
  const videoUrl = payload.videoUrl.trim().slice(0, SCHEMA_LIMITS.URL_MAX);
  const zipUrl = payload.zipUrl.trim().slice(0, SCHEMA_LIMITS.URL_MAX);

  if (name.length < SCHEMA_LIMITS.NAME_MIN) {
    throw new Error('Skill Name must be at least 2 characters.');
  }
  if (!isValidImageValue(imageUrl)) {
    throw new Error('Image must be a valid URL or a compressed JPG/PNG/WebP image.');
  }
  if (!isValidHttpUrl(videoUrl)) {
    throw new Error('Please enter a valid Video URL starting with https:// or http://.');
  }
  if (!isValidHttpUrl(zipUrl)) {
    throw new Error('Please enter a valid Skill ZIP Download URL starting with https:// or http://.');
  }

  return { name, imageUrl, videoUrl, zipUrl };
}

export async function fetchSkills(): Promise<SkillRecord[]> {
  const path = 'skills';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    const items: SkillRecord[] = [];
    for (const d of snap.docs) {
      const data = d.data() as Partial<SkillRecord>;
      if (!data.name || !data.videoUrl || !data.zipUrl) continue;
      items.push({
        id: d.id,
        name: data.name,
        imageUrl: data.imageUrl || '',
        videoUrl: data.videoUrl,
        zipUrl: data.zipUrl,
        ownerId: data.ownerId || '',
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      });
    }

    items.sort((a, b) => {
      const tA = (a.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
      const tB = (b.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
      return tB - tA;
    });

    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addSkill(payload: SaveSkillPayload, ownerId: string): Promise<string> {
  const clean = validatePayload(payload);
  const skillId = makeSafeId('skill');
  const path = `skills/${skillId}`;

  try {
    await setDoc(doc(db, 'skills', skillId), {
      name: clean.name,
      imageUrl: clean.imageUrl || '',
      videoUrl: clean.videoUrl,
      zipUrl: clean.zipUrl,
      ownerId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return skillId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSkill(skillId: string, payload: SaveSkillPayload): Promise<void> {
  const clean = validatePayload(payload);
  const path = `skills/${skillId}`;

  try {
    await updateDoc(doc(db, 'skills', skillId), {
      name: clean.name,
      imageUrl: clean.imageUrl || '',
      videoUrl: clean.videoUrl,
      zipUrl: clean.zipUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSkill(skillId: string): Promise<void> {
  const path = `skills/${skillId}`;
  try {
    await deleteDoc(doc(db, 'skills', skillId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
