import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getPerson, getEntriesByPersonSorted, deleteEntry, deletePerson, updatePerson, type Entry } from '../db';
import { getTacticById, TACTICS } from '../data/tactics';
import PatternRadar from '../components/PatternRadar';
import ExportButton from '../components/ExportButton';
import AddEntryModal from '../components/AddEntryModal';
import MonthlyReview from '../components/MonthlyReview';
import ReminderSettings from '../components/ReminderSettings';
import TrustScore from '../components/TrustScore';
import PatternAlert from '../components/PatternAlert';
import SwipeToDelete from '../components/SwipeToDelete';
import CalmSuggestion from '../components/CalmSuggestion';
import { useToast } from '../components/Toast';
import { PersonDetailSkeleton } from '../components/Skeleton';
import { haptic } from '../utils/haptics';

interface PersonDetailViewProps {
  selectedPersonId: string | null;
  onSelectPerson: (id: string) => void;
}

export default function PersonDetailView({ onSelectPerson }: PersonDetailViewProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [person, setPerson] = useState<any>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [showMonthlyReview, setShowMonthlyReview] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTactic, setFilterTactic] = useState<string>('all');
  const [filterFlag, setFilterFlag] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showEditPerson, setShowEditPerson] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRelationship, setEditRelationship] = useState<string>('Other');
  const [editIntro, setEditIntro] = useState('');

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    const [personData, entriesData] = await Promise.all([
      getPerson(id),
      getEntriesByPersonSorted(id),
    ]);
    setPerson(personData);
    setEntries(entriesData);
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (window.confirm('Delete this entry?')) {
      haptic('medium');
      await deleteEntry(entryId);
      loadData();
      setRefreshKey(k => k + 1);
    }
  };

  const handleDeletePerson = async () => {
    if (window.confirm('Delete this person and all their entries? This cannot be undone.')) {
      haptic('heavy');
      await deletePerson(id!);
      onSelectPerson('');
      window.dispatchEvent(new Event('person-changed'));
      navigate('/');
    }
  };

  const handleAddEntry = async (entryData: any) => {
    const { createEntry } = await import('../db');
    haptic('success');
    await createEntry({ ...entryData, personId: id });
    setShowAddEntry(false);
    await loadData();
    setRefreshKey(k => k + 1);
    showToast('Entry saved');
  };

  const openEditPerson = () => {
    if (!person) return;
    setEditName(person.name);
    setEditRelationship(person.relationshipType);
    setEditIntro(person.intro || '');
    setShowEditPerson(true);
  };

  const handleSavePerson = async () => {
    if (!editName.trim() || !person) return;
    haptic('success');
    await updatePerson({ ...person, name: editName.trim(), relationshipType: editRelationship as any, intro: editIntro.trim() });
    setShowEditPerson(false);
    loadData();
    window.dispatchEvent(new Event('person-changed'));
    showToast('Person updated');
  };

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesText = entry.freeTextDescription.toLowerCase().includes(q)
          || entry.feeling?.toLowerCase().includes(q)
          || entry.outcome?.toLowerCase().includes(q);
        if (!matchesText) return false;
      }
      if (filterTactic !== 'all' && entry.tacticTag !== filterTactic) return false;
      if (filterFlag !== 'all' && entry.flagType !== filterFlag) return false;
      return true;
    });
  }, [entries, searchQuery, filterTactic, filterFlag]);

  if (!person) {
    return (
      <div className="p-4">
        <PersonDetailSkeleton />
      </div>
    );
  }

  return (
    <div className="flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-start sm:gap-4 mb-4">
        <div className="min-w-0">
          <div className="font-fraunces text-[24px] font-semibold break-words" style={{ fontFamily: "'Fraunces', serif" }}>
            {person.name}
          </div>
          <div className="text-xs text-[#655C54] mt-0.5">
            {person.relationshipType} · {entries.length} logged {entries.length === 1 ? 'entry' : 'entries'}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full sm:flex sm:flex-wrap sm:w-auto sm:items-center">
          <button
            onClick={() => setShowAddEntry(true)}
            className="w-full sm:w-auto flex items-center justify-center whitespace-nowrap px-3.5 py-2 rounded-lg border-none bg-[#3F6E64] text-white font-semibold text-xs cursor-pointer tap-target"
            style={{ fontFamily: 'inherit' }}
          >
            + Log an entry
          </button>
          <button
            onClick={openEditPerson}
            className="w-full sm:w-auto flex items-center justify-center whitespace-nowrap px-3 py-2 rounded-lg border border-[#E4DDCE] bg-transparent text-[#655C54] text-xs cursor-pointer tap-target"
            style={{ fontFamily: 'inherit' }}
          >
            Edit
          </button>
          <button
            onClick={handleDeletePerson}
            className="w-full sm:w-auto flex items-center justify-center whitespace-nowrap px-3 py-2 rounded-lg border border-[#E4DDCE] bg-transparent text-[#655C54] text-xs cursor-pointer tap-target"
            style={{ fontFamily: 'inherit' }}
          >
            Remove
          </button>
          <ExportButton personId={id!} personName={person.name} />
        </div>
      </div>

      {/* Pattern Radar */}
      <div className="mt-5 bg-[#FFFFFF] border border-[#E4DDCE] rounded-[12px] p-4 overflow-hidden">
        <div className="text-xs font-semibold mb-0.5">Pattern Radar</div>
        <div className="text-xs text-[#655C54] mb-1.5">Shape grows with repetition, not with any single moment.</div>
        {entries.length === 0 ? (
          <div className="flex flex-col items-center py-6">
            <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="mb-3">
              <circle cx="40" cy="40" r="36" fill="#DCE8E4" opacity="0.5" />
              <polygon points="40,15 55,30 55,50 40,65 25,50 25,30" fill="none" stroke="#3F6E64" strokeWidth="1.5" opacity="0.4" />
              <polygon points="40,22 50,32 50,48 40,58 30,48 30,32" fill="none" stroke="#3F6E64" strokeWidth="1.5" opacity="0.25" />
              <circle cx="40" cy="40" r="3" fill="#3F6E64" opacity="0.5" />
            </svg>
            <div className="text-xs text-[#655C54] text-center max-w-[200px]">
              Log your first red-flag entry to start seeing a shape here.
            </div>
          </div>
        ) : (
          <div className="w-full overflow-hidden">
            <PatternRadar personId={id!} refreshKey={refreshKey} />
          </div>
        )}
      </div>

      {/* Trust Score */}
      {entries.length > 0 && (
        <div className="mt-4">
          <TrustScore personId={id!} refreshKey={refreshKey} />
        </div>
      )}

      {/* Pattern Alerts */}
      <div className="mt-4">
        <PatternAlert personId={id!} refreshKey={refreshKey} personName={person.name} personIntro={person.intro || ''} />
      </div>

      {/* Monthly Review - Collapsible */}
      <div className="mt-4 bg-[#FFFFFF] border border-[#E4DDCE] rounded-[12px] overflow-hidden">
        <button
          onClick={() => setShowMonthlyReview(!showMonthlyReview)}
          className="w-full flex items-center justify-between p-4 cursor-pointer"
          style={{ fontFamily: 'inherit' }}
        >
          <div className="text-left">
            <div className="text-xs font-semibold">Monthly Review</div>
            <div className="text-xs text-[#655C54]">See patterns and trends this month</div>
          </div>
          <svg
            className={`w-5 h-5 text-[#655C54] transition-transform ${showMonthlyReview ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {showMonthlyReview && (
          <div className="px-4 pb-4">
            <MonthlyReview personId={id!} />
          </div>
        )}
      </div>

      {/* Reminder Settings - Collapsible */}
      <div className="mt-4 bg-[#FFFFFF] border border-[#E4DDCE] rounded-[12px] overflow-hidden">
        <button
          onClick={() => setShowReminders(!showReminders)}
          className="w-full flex items-center justify-between p-4 cursor-pointer"
          style={{ fontFamily: 'inherit' }}
        >
          <div className="text-left">
            <div className="text-xs font-semibold">Reminders</div>
            <div className="text-xs text-[#655C54]">Get notified to check in periodically</div>
          </div>
          <svg
            className={`w-5 h-5 text-[#655C54] transition-transform ${showReminders ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {showReminders && (
          <div className="px-4 pb-4">
            <ReminderSettings personId={id!} personName={person.name} />
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="mt-5.5">
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-xs font-semibold">Timeline</div>
          {entries.length > 0 && (
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`text-xs px-2.5 py-1.5 rounded-lg transition-colors ${showFilters ? 'bg-[#DCE8E4] text-[#3F6E64]' : 'text-[#655C54] hover:bg-[#E4DDCE]'}`}
              style={{ fontFamily: 'inherit' }}
            >
              {showFilters ? 'Hide filters' : 'Filter'}
            </button>
          )}
        </div>

        {/* Search & Filters */}
        {showFilters && entries.length > 0 && (
          <div className="bg-[#FFFFFF] border border-[#E4DDCE] rounded-xl p-3 mb-3 space-y-2.5">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#655C54]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search entries..."
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50"
                style={{ fontFamily: 'inherit', minHeight: '44px' }}
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filterFlag}
                onChange={(e) => setFilterFlag(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-lg border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50"
                style={{ fontFamily: 'inherit', minHeight: '44px', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23655C54' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', paddingRight: '30px' }}
              >
                <option value="all">All flags</option>
                <option value="red">Red flags</option>
                <option value="green">Green flags</option>
                <option value="none">Notes</option>
              </select>
              <select
                value={filterTactic}
                onChange={(e) => setFilterTactic(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-lg border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50"
                style={{ fontFamily: 'inherit', minHeight: '44px', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23655C54' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', paddingRight: '30px' }}
              >
                <option value="all">All patterns</option>
                {TACTICS.filter(t => t.id !== 'unsure').map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {entries.length === 0 && (
          <div className="flex flex-col items-center py-8">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" className="mb-3">
              <rect x="8" y="12" width="48" height="40" rx="4" fill="#F7F4EE" stroke="#E4DDCE" strokeWidth="1.5" />
              <line x1="16" y1="24" x2="40" y2="24" stroke="#D9D4CC" strokeWidth="2" strokeLinecap="round" />
              <line x1="16" y1="32" x2="36" y2="32" stroke="#D9D4CC" strokeWidth="2" strokeLinecap="round" />
              <line x1="16" y1="40" x2="32" y2="40" stroke="#D9D4CC" strokeWidth="2" strokeLinecap="round" />
              <circle cx="48" cy="44" r="10" fill="#DCE8E4" stroke="#3F6E64" strokeWidth="1.5" />
              <path d="M48 40v8M44 44h8" stroke="#3F6E64" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div className="text-xs text-[#655C54] text-center">
              Nothing logged yet. Tap "+ Log an entry" to start.
            </div>
          </div>
        )}
        {entries.length > 0 && filteredEntries.length === 0 && (
          <div className="text-xs text-[#655C54] py-4 text-center">No entries match your filters.</div>
        )}
        <div className="flex flex-col gap-2.5">
          {filteredEntries.map((entry) => (
            <SwipeToDelete key={entry.id} onDelete={() => handleDeleteEntry(entry.id)}>
              <EntryCard entry={entry} personId={id!} personName={person.name} personIntro={person.intro || ''} onDelete={() => handleDeleteEntry(entry.id)} />
            </SwipeToDelete>
          ))}
        </div>
      </div>

      {showAddEntry && (
        <AddEntryModal onClose={() => setShowAddEntry(false)} onSave={handleAddEntry} />
      )}

      {showEditPerson && (
        <div
          className="fixed inset-0 bg-[rgba(38,34,32,0.5)] flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
          onClick={() => setShowEditPerson(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:w-[400px] max-h-[90dvh] overflow-y-auto shadow-2xl"
            style={{ fontFamily: "'Inter', sans-serif", paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}
          >
            <div className="flex items-center justify-between p-5 pb-3 border-b border-[#E4DDCE]">
              <div className="font-fraunces font-semibold text-lg" style={{ fontFamily: "'Fraunces', serif" }}>
                Edit person
              </div>
              <button
                onClick={() => setShowEditPerson(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F7F4EE] transition-colors text-[#655C54]"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-[#655C54] block mb-1.5">Name or nickname</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50"
                  style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '48px' }}
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#655C54] block mb-1.5">Relationship</label>
                <select
                  value={editRelationship}
                  onChange={(e) => setEditRelationship(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50"
                  style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '48px', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23655C54' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '40px' }}
                >
                  <option value="Acquaintance">Acquaintance</option>
                  <option value="Stranger">Stranger</option>
                  <option value="Partner">Partner</option>
                  <option value="Family">Family</option>
                  <option value="Friend">Friend</option>
                  <option value="Coworker">Coworker</option>
                  <option value="Employee">Employee</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-[#655C54] block mb-1.5">About this person</label>
                <textarea
                  value={editIntro}
                  onChange={(e) => setEditIntro(e.target.value)}
                  placeholder="e.g. My employee who handles purchases. Been working with me for 6 months."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 resize-none"
                  style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '80px' }}
                />
              </div>
            </div>
            <div className="sticky bottom-0 bg-white p-5 pt-3 border-t border-[#E4DDCE] flex gap-3">
              <button
                onClick={() => setShowEditPerson(false)}
                className="flex-1 py-3.5 rounded-xl border border-[#E4DDCE] bg-transparent text-[#655C54] font-medium text-sm"
                style={{ fontFamily: 'inherit', minHeight: '48px' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSavePerson}
                disabled={!editName.trim()}
                className="flex-1 py-3.5 rounded-xl border-none bg-[#3F6E64] text-white font-semibold text-sm disabled:opacity-40"
                style={{ fontFamily: 'inherit', minHeight: '48px' }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EntryCard({ entry, personId, personName, personIntro, onDelete }: { entry: Entry; personId: string; personName: string; personIntro: string; onDelete: () => void }) {
  const navigate = useNavigate();
  const tactic = entry.tacticTag && entry.tacticTag !== 'unsure' ? getTacticById(entry.tacticTag) : null;
  const dateStr = new Date(entry.date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const flagConfig = {
    red: { border: 'border-l-[#B1503A]', bg: 'bg-[#FDF6F4]', badge: 'bg-[#F3DED8] text-[#B1503A]', label: 'Red flag' },
    green: { border: 'border-l-[#5E7C4F]', bg: 'bg-[#F4F7F2]', badge: 'bg-[#E0ECD8] text-[#5E7C4F]', label: 'Green flag' },
    none: { border: 'border-l-[#3F6E64]', bg: 'bg-[#F4F8F6]', badge: 'bg-[#DCE8E4] text-[#3F6E64]', label: 'Note' },
  };

  const flag = flagConfig[entry.flagType] || flagConfig.none;

  return (
    <div
      className={`${flag.bg} border border-[#E4DDCE] ${flag.border} border-l-[3px] rounded-[10px] p-3.5 transition-shadow hover:shadow-sm`}
    >
      <div className="flex justify-between items-center mb-1.5">
        <div className="flex items-center gap-2">
          <span className={`${flag.badge} text-[10px] font-semibold px-2 py-0.5 rounded-[999px] uppercase tracking-wide`}>
            {flag.label}
          </span>
          <div className="font-mono text-xs text-[#655C54]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            {dateStr}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/entry/${personId}/${entry.id}`)}
            className="border-none bg-none text-[#655C54]/50 text-xs cursor-pointer hover:text-[#3F6E64] transition-colors"
          >
            edit
          </button>
          <button
            onClick={onDelete}
            className="border-none bg-none text-[#655C54]/50 text-xs cursor-pointer hover:text-[#B1503A] transition-colors"
          >
            delete
          </button>
        </div>
      </div>
      <div className="text-sm leading-relaxed mb-2">{entry.freeTextDescription}</div>
      <div className="flex gap-1.5 flex-wrap items-center">
        {tactic && (
          <span className="bg-[#F3DED8] text-[#B1503A] text-xs font-semibold px-2 py-0.75 rounded-[999px]">
            {tactic.name}
          </span>
        )}
        {entry.outcome && (
          <span className="bg-[#EFEAE0] text-[#655C54] text-xs px-2 py-0.75 rounded-[999px]">
            {entry.outcome}
          </span>
        )}
        {entry.impact && (
          <span
            className="text-xs font-semibold px-2 py-0.75 rounded-[999px]"
            style={{
              backgroundColor: entry.impact === 'high' ? '#FDF2F0' : entry.impact === 'medium' ? '#FFFBEB' : '#EDF5F1',
              color: entry.impact === 'high' ? '#B1503A' : entry.impact === 'medium' ? '#92400E' : '#4A7A5C',
            }}
          >
            Impact: {entry.impact}
          </span>
        )}
        {entry.feeling && (
          <span className="text-xs text-[#655C54]">felt: {entry.feeling}</span>
        )}
      </div>
      {entry.impact === 'low' && (
        <div className="mt-2 text-xs text-[#4A7A5C]">
          Low impact — probably not worth extra worry.
        </div>
      )}
      {tactic && (
        <div className="mt-2 text-xs text-[#3F6E64] italic">
          Script: {tactic.script}
        </div>
      )}
      {entry.flagType === 'red' && entry.tacticTag && (entry.tacticTag === 'boundary-break' || entry.tacticTag === 'unauthorized') && (
        <CalmSuggestion situation={entry.freeTextDescription} tactic={entry.tacticTag} personName={personName} personIntro={personIntro} />
      )}
    </div>
  );
}
