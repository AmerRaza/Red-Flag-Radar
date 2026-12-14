import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'red-flag-radar-calibration';
const STORE_NAME = 'calibration';

interface CalibrationState {
  id: string;
  lastNudgeShown: string | null;
  redFlagCount: number;
}

async function getDB(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    },
  });
}

export async function getCalibrationState(): Promise<CalibrationState> {
  const db = await getDB();
  const state = await db.get(STORE_NAME, 'state');
  return state || { id: 'state', lastNudgeShown: null, redFlagCount: 0 };
}

export async function incrementRedFlagCount(): Promise<number> {
  const db = await getDB();
  const state = await getCalibrationState();
  state.redFlagCount += 1;
  await db.put(STORE_NAME, state);
  return state.redFlagCount;
}

export async function markNudgeShown(): Promise<void> {
  const db = await getDB();
  const state = await getCalibrationState();
  state.lastNudgeShown = new Date().toISOString();
  await db.put(STORE_NAME, state);
}

export async function shouldShowNudge(): Promise<boolean> {
  const state = await getCalibrationState();
  
  // Show on every 5th red flag
  if (state.redFlagCount > 0 && state.redFlagCount % 5 === 0) {
    if (state.lastNudgeShown !== String(state.redFlagCount)) {
      return true;
    }
  }
  
  // Show monthly
  if (state.lastNudgeShown) {
    const lastShown = new Date(state.lastNudgeShown);
    const now = new Date();
    const daysSince = (now.getTime() - lastShown.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince >= 30) {
      return true;
    }
  }
  
  return false;
}
