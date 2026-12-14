import { openDB, DBSchema, IDBPDatabase } from 'idb';

export interface Person {
  id: string;
  name: string;
  relationshipType: 'Acquaintance' | 'Stranger' | 'Partner' | 'Family' | 'Friend' | 'Coworker' | 'Employee' | 'Other';
  intro: string;
  createdAt: string;
}

export interface Entry {
  id: string;
  personId: string;
  date: string;
  freeTextDescription: string;
  flagType: 'red' | 'green' | 'none';
  tacticTag: string | null;
  outcome: 'Acknowledged' | 'Denied' | 'Escalated' | 'Just dropped' | null;
  feeling: string;
  impact?: 'low' | 'medium' | 'high' | null;
  createdAt: string;
}

interface RedFlagRadarDB extends DBSchema {
  people: {
    key: string;
    value: Person;
    indexes: {
      'by-createdAt': string;
    };
  };
  entries: {
    key: string;
    value: Entry;
    indexes: {
      'by-personId': string;
      'by-date': string;
      'by-personId-date': [string, string];
    };
  };
}

let db: IDBPDatabase<RedFlagRadarDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<RedFlagRadarDB>> {
  if (db) return db;
  
  db = await openDB<RedFlagRadarDB>('red-flag-radar', 1, {
    upgrade(db) {
      // People store
      if (!db.objectStoreNames.contains('people')) {
        const peopleStore = db.createObjectStore('people', { keyPath: 'id' });
        peopleStore.createIndex('by-createdAt', 'createdAt');
      }
      
      // Entries store
      if (!db.objectStoreNames.contains('entries')) {
        const entriesStore = db.createObjectStore('entries', { keyPath: 'id' });
        entriesStore.createIndex('by-personId', 'personId');
        entriesStore.createIndex('by-date', 'date');
        entriesStore.createIndex('by-personId-date', ['personId', 'date']);
      }
    },
  });
  
  return db;
}

// Person CRUD
export async function createPerson(person: Omit<Person, 'id' | 'createdAt'>): Promise<Person> {
  const db = await getDB();
  const newPerson: Person = {
    ...person,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  await db.add('people', newPerson);
  return newPerson;
}

export async function getPerson(id: string): Promise<Person | undefined> {
  const db = await getDB();
  return db.get('people', id);
}

export async function getAllPeople(): Promise<Person[]> {
  const db = await getDB();
  return db.getAll('people');
}

export async function updatePerson(person: Person): Promise<void> {
  const db = await getDB();
  await db.put('people', person);
}

export async function deletePerson(id: string): Promise<void> {
  const db = await getDB();
  // Delete all entries for this person first
  const entries = await db.getAllFromIndex('entries', 'by-personId', id);
  for (const entry of entries) {
    await db.delete('entries', entry.id);
  }
  await db.delete('people', id);
}

// Entry CRUD
export async function createEntry(entry: Omit<Entry, 'id' | 'createdAt'>): Promise<Entry> {
  const db = await getDB();
  const newEntry: Entry = {
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  await db.add('entries', newEntry);
  return newEntry;
}

export async function getEntry(id: string): Promise<Entry | undefined> {
  const db = await getDB();
  return db.get('entries', id);
}

export async function getEntriesByPerson(personId: string): Promise<Entry[]> {
  const db = await getDB();
  return db.getAllFromIndex('entries', 'by-personId', personId);
}

export async function getEntriesByPersonSorted(personId: string): Promise<Entry[]> {
  const db = await getDB();
  const entries = await db.getAllFromIndex('entries', 'by-personId', personId);
  return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function updateEntry(entry: Entry): Promise<void> {
  const db = await getDB();
  await db.put('entries', entry);
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('entries', id);
}

// Analytics helpers
export async function getTacticCounts(personId: string): Promise<Record<string, number>> {
  const entries = await getEntriesByPerson(personId);
  const redFlagEntries = entries.filter(e => e.flagType === 'red');
  
  const counts: Record<string, number> = {};
  for (const entry of redFlagEntries) {
    if (entry.tacticTag && entry.tacticTag !== 'unsure') {
      counts[entry.tacticTag] = (counts[entry.tacticTag] || 0) + 1;
    } else {
      counts['untagged'] = (counts['untagged'] || 0) + 1;
    }
  }
  
  return counts;
}

export async function getMonthlyStats(personId: string): Promise<{
  thisMonthCount: number;
  lastMonthCount: number;
  redVsGreenRatio: { red: number; green: number };
  outcomeRatio: Record<string, number>;
  mostFrequentTactic: string | null;
}> {
  const entries = await getEntriesByPerson(personId);
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  
  const thisMonthEntries = entries.filter(e => new Date(e.date) >= thisMonth);
  const lastMonthEntries = entries.filter(e => {
    const d = new Date(e.date);
    return d >= lastMonth && d < thisMonth;
  });
  
  const redFlags = entries.filter(e => e.flagType === 'red');
  const greenFlags = entries.filter(e => e.flagType === 'green');
  
  const outcomeRatio: Record<string, number> = {};
  for (const entry of redFlags) {
    if (entry.outcome) {
      outcomeRatio[entry.outcome] = (outcomeRatio[entry.outcome] || 0) + 1;
    }
  }
  
  const tacticCounts = await getTacticCounts(personId);
  const mostFrequentTactic = Object.entries(tacticCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  
  return {
    thisMonthCount: thisMonthEntries.length,
    lastMonthCount: lastMonthEntries.length,
    redVsGreenRatio: {
      red: redFlags.length,
      green: greenFlags.length,
    },
    outcomeRatio,
    mostFrequentTactic,
  };
}

// Backup / Restore
export interface BackupData {
  version: 1;
  exportedAt: string;
  people: Person[];
  entries: Entry[];
}

export async function exportAllData(): Promise<BackupData> {
  const db = await getDB();
  const people = await db.getAll('people');
  const entries = await db.getAll('entries');
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    people,
    entries,
  };
}

export async function importAllData(data: BackupData): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['people', 'entries'], 'readwrite');
  await tx.objectStore('people').clear();
  await tx.objectStore('entries').clear();
  for (const person of data.people) {
    await tx.objectStore('people').put(person);
  }
  for (const entry of data.entries) {
    await tx.objectStore('entries').put(entry);
  }
  await tx.done;
}
