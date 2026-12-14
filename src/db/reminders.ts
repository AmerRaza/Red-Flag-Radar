import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface ReminderSettings {
  personId: string;
  enabled: boolean;
  intervalDays: number;
  lastNotified: string | null;
}

interface RemindersDB extends DBSchema {
  reminders: {
    key: string;
    value: ReminderSettings;
  };
}

let remindersDb: IDBPDatabase<RemindersDB> | null = null;

async function getRemindersDB(): Promise<IDBPDatabase<RemindersDB>> {
  if (remindersDb) return remindersDb;
  
  remindersDb = await openDB<RemindersDB>('red-flag-radar-reminders', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('reminders')) {
        db.createObjectStore('reminders', { keyPath: 'personId' });
      }
    },
  });
  
  return remindersDb;
}

export async function getReminderSettings(personId: string): Promise<ReminderSettings> {
  const db = await getRemindersDB();
  const settings = await db.get('reminders', personId);
  return settings || { personId, enabled: false, intervalDays: 7, lastNotified: null };
}

export async function updateReminderSettings(settings: ReminderSettings): Promise<void> {
  const db = await getRemindersDB();
  await db.put('reminders', settings);
}

export async function deleteReminderSettings(personId: string): Promise<void> {
  const db = await getRemindersDB();
  await db.delete('reminders', personId);
}

export async function getAllReminderSettings(): Promise<ReminderSettings[]> {
  const db = await getRemindersDB();
  return db.getAll('reminders');
}

export async function shouldNotify(settings: ReminderSettings): Promise<boolean> {
  if (!settings.enabled) return false;
  
  if (!settings.lastNotified) return true;
  
  const lastNotified = new Date(settings.lastNotified);
  const now = new Date();
  const daysSince = (now.getTime() - lastNotified.getTime()) / (1000 * 60 * 60 * 24);
  
  return daysSince >= settings.intervalDays;
}

export async function markAsNotified(personId: string): Promise<void> {
  const settings = await getReminderSettings(personId);
  settings.lastNotified = new Date().toISOString();
  await updateReminderSettings(settings);
}

// Notification permission helpers
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    return false;
  }
  
  if (Notification.permission === 'granted') {
    return true;
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  
  return false;
}

export async function sendNotification(personName: string): Promise<void> {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }
  
  new Notification('Red Flag Radar', {
    body: `It's been a while since you logged anything about ${personName}`,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: `reminder-${personName}`,
  });
}
