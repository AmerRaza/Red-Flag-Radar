import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllPeople, type Person } from '../db';

interface PeopleViewProps {
  selectedPersonId: string | null;
  onSelectPerson: (id: string) => void;
}

export default function PeopleView({ selectedPersonId, onSelectPerson }: PeopleViewProps) {
  const navigate = useNavigate();
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPeople();
  }, []);

  useEffect(() => {
    if (selectedPersonId) {
      navigate(`/person/${selectedPersonId}`);
    }
  }, [selectedPersonId, navigate]);

  const loadPeople = async () => {
    const loaded = await getAllPeople();
    setPeople(loaded);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center pt-16 text-center">
        <div className="text-sm text-[#655C54]">Loading...</div>
      </div>
    );
  }

  if (people.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center pt-16 text-center">
        <div className="mb-6">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="56" fill="#DCE8E4" />
            <circle cx="60" cy="45" r="14" fill="#3F6E64" opacity="0.6" />
            <path d="M38 82c0-12.15 9.85-22 22-22s22 9.85 22 22" fill="#3F6E64" opacity="0.4" />
            <circle cx="85" cy="75" r="14" fill="#F7F4EE" stroke="#3F6E64" strokeWidth="2" />
            <path d="M85 69v12M79 75h12" stroke="#3F6E64" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <div className="font-fraunces text-xl text-[#262220] mb-1.5" style={{ fontFamily: "'Fraunces', serif" }}>
          No one added yet
        </div>
        <div className="text-sm text-[#655C54] max-w-[260px] leading-relaxed">
          Add someone you interact with to start tracking patterns over time.
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <div className="font-fraunces text-[24px] font-semibold" style={{ fontFamily: "'Fraunces', serif" }}>
          People
        </div>
        <div className="text-xs text-[#655C54] mt-0.5">{people.length} {people.length === 1 ? 'person' : 'people'}</div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {people.map((person) => (
          <button
            key={person.id}
            onClick={() => onSelectPerson(person.id)}
            className="flex items-center gap-3 p-4 bg-white border border-[#E4DDCE] rounded-xl text-left hover:shadow-sm transition-shadow"
            style={{ minHeight: '72px' }}
          >
            <div className="w-10 h-10 rounded-full bg-[#DCE8E4] flex items-center justify-center flex-shrink-0">
              <span className="text-[#3F6E64] font-semibold text-sm">
                {person.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#262220] truncate">{person.name}</div>
              <div className="text-xs text-[#655C54]">{person.relationshipType}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
