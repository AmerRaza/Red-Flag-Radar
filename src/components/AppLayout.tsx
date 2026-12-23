import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getAllPeople, createPerson, type Person } from '../db';

const TEAL_SOFT = '#DCE8E4';

interface AppLayoutProps {
  children: React.ReactNode;
  selectedPersonId: string | null;
  onSelectPerson: (id: string) => void;
}

export default function AppLayout({ children, selectedPersonId, onSelectPerson }: AppLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [people, setPeople] = useState<Person[]>([]);
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'people' | 'library'>('people');
  const [formData, setFormData] = useState({
    name: '',
    relationshipType: 'Other' as const,
    intro: '',
  });

  useEffect(() => {
    loadPeople();
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname === '/library') {
      setSidebarTab('library');
    } else {
      setSidebarTab('people');
    }
  }, [location.pathname]);

  useEffect(() => {
    const handler = () => loadPeople();
    window.addEventListener('person-changed', handler);
    return () => window.removeEventListener('person-changed', handler);
  }, []);

  const loadPeople = async () => {
    const loaded = await getAllPeople();
    setPeople(loaded);
  };

  const handleAddPerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const newPerson = await createPerson(formData);
    setFormData({ name: '', relationshipType: 'Other', intro: '' });
    setShowAddPerson(false);
    loadPeople();
    onSelectPerson(newPerson.id);
    window.dispatchEvent(new Event('person-changed'));
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F7F4EE] lg:rounded-xl lg:overflow-hidden lg:border lg:border-[#E4DDCE]" style={{ fontFamily: "'Inter', sans-serif", color: '#262220' }}>
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-[280px] max-w-[85vw] lg:max-w-none lg:w-[260px] flex-shrink-0 bg-[#FFFFFF] border-r border-[#E4DDCE] flex flex-col
        transform transition-transform duration-200 ease-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
        style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="p-5 pb-3 cursor-pointer" onClick={() => { onSelectPerson(''); navigate('/'); setSidebarOpen(false); }}>
          <div className="font-fraunces font-semibold text-xl tracking-tight" style={{ fontFamily: "'Fraunces', serif" }}>
            Red Flag Radar
          </div>
          <div className="text-xs text-[#655C54] mt-0.5">private pattern journal</div>
        </div>

        {/* People / Library Toggle */}
        <div className="px-3 mb-2">
          <div className="flex bg-[#F7F4EE] rounded-lg p-0.5">
            <button
              onClick={() => { setSidebarTab('people'); onSelectPerson(''); navigate('/'); setSidebarOpen(false); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                sidebarTab === 'people'
                  ? 'bg-white text-[#3F6E64] shadow-sm'
                  : 'text-[#655C54] hover:text-[#262220]'
              }`}
            >
              People
            </button>
            <button
              onClick={() => { setSidebarTab('library'); navigate('/library'); setSidebarOpen(false); }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                sidebarTab === 'library'
                  ? 'bg-white text-[#3F6E64] shadow-sm'
                  : 'text-[#655C54] hover:text-[#262220]'
              }`}
            >
              Library
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-1 px-2.5">
          {people.map((p) => (
            <button
              key={p.id}
              onClick={() => { onSelectPerson(p.id); navigate(`/person/${p.id}`); setSidebarOpen(false); }}
              className="w-full text-left p-2.5 rounded-lg border-none mb-1 cursor-pointer transition-colors"
              style={{
                background: selectedPersonId === p.id ? TEAL_SOFT : 'transparent',
              }}
            >
              <div className="text-sm font-medium text-[#262220]">{p.name}</div>
              <div className="text-xs text-[#655C54]">{p.relationshipType}</div>
            </button>
          ))}
          {people.length === 0 && (
            <div className="text-xs text-[#655C54] p-2.5">No one added yet.</div>
          )}
        </div>

        <div className="p-3 space-y-2">
          <button
            onClick={() => setShowAddPerson(true)}
            className="w-full py-3 rounded-xl border border-[#3F6E64] bg-transparent text-[#3F6E64] font-semibold text-sm cursor-pointer hover:bg-[#DCE8E4] transition-colors"
            style={{ fontFamily: 'inherit', minHeight: '48px' }}
          >
            + Add person
          </button>
          <button
            onClick={() => { navigate('/settings'); setSidebarOpen(false); }}
            className="w-full py-3 rounded-xl border border-[#E4DDCE] bg-transparent text-[#655C54] font-medium text-sm cursor-pointer hover:bg-[#F7F4EE] transition-colors flex items-center justify-center gap-2"
            style={{ fontFamily: 'inherit', minHeight: '48px' }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </button>
        </div>

        <div className="px-4 pb-4 text-xs text-[#655C54] leading-relaxed">
          This is a private, self-authored journal — not a diagnostic tool. Data stays on your device only.
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center p-4 border-b border-[#E4DDCE] bg-white">
          <button
            onClick={() => setSidebarOpen(true)}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#F7F4EE] transition-colors"
            aria-label="Open menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#262220" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
          <div className="ml-3 font-fraunces font-semibold text-lg" style={{ fontFamily: "'Fraunces', serif" }}>
            Red Flag Radar
          </div>
        </div>

        <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {children}
        </div>
      </div>

      {/* Add Person Modal */}
      {showAddPerson && (
        <div
          className="fixed inset-0 bg-[rgba(38,34,32,0.5)] flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
          onClick={() => setShowAddPerson(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFFFF] rounded-t-2xl sm:rounded-2xl w-full sm:w-[400px] max-h-[90dvh] overflow-y-auto shadow-2xl"
            style={{ fontFamily: "'Inter', sans-serif", color: '#262220', paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 pb-3 border-b border-[#E4DDCE]">
              <div className="font-fraunces font-semibold text-lg" style={{ fontFamily: "'Fraunces', serif" }}>
                Add person
              </div>
              <button
                onClick={() => setShowAddPerson(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F7F4EE] transition-colors text-[#655C54]"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-[#655C54] block mb-1.5">Name or nickname</label>
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. J. or 'my manager'"
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 focus:border-[#3F6E64]"
                  style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '48px' }}
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#655C54] block mb-1.5">Relationship</label>
                <select
                  value={formData.relationshipType}
                  onChange={(e) => setFormData({ ...formData, relationshipType: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 focus:border-[#3F6E64]"
                  style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '48px', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23655C54' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '40px' }}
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
                <label className="text-xs font-medium text-[#655C54] block mb-1.5">About this person (optional)</label>
                <textarea
                  value={formData.intro}
                  onChange={(e) => setFormData({ ...formData, intro: e.target.value })}
                  placeholder="e.g. My employee who handles purchases. Been working with me for 6 months. I trust him but need clear boundaries on spending."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-[#E4DDCE] text-sm bg-[#F7F4EE] focus:outline-none focus:ring-2 focus:ring-[#3F6E64]/50 focus:border-[#3F6E64] resize-none"
                  style={{ boxSizing: 'border-box', fontFamily: 'inherit', minHeight: '80px' }}
                />
                <div className="text-[10px] text-[#655C54] mt-1">Used by AI to give personalized, relationship-friendly advice</div>
              </div>
            </div>

            {/* Actions - Sticky bottom on mobile */}
            <div className="sticky bottom-0 bg-white p-5 pt-3 border-t border-[#E4DDCE] flex gap-3">
              <button
                onClick={() => setShowAddPerson(false)}
                className="flex-1 py-3.5 rounded-xl border border-[#E4DDCE] bg-transparent text-[#655C54] font-medium text-sm cursor-pointer hover:bg-[#F7F4EE] transition-colors"
                style={{ fontFamily: 'inherit', minHeight: '48px' }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddPerson}
                disabled={!formData.name.trim()}
                className="flex-1 py-3.5 rounded-xl border-none bg-[#3F6E64] text-white font-semibold text-sm cursor-pointer disabled:opacity-40 hover:bg-[#345D54] transition-colors"
                style={{ fontFamily: 'inherit', minHeight: '48px' }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
