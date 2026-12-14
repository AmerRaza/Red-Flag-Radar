import React, { useState, useEffect, useCallback } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";

const STORAGE_KEY = "redflag-radar-data-v1";

const INK = "#262220";
const INK_SOFT = "#655C54";
const PAPER = "#F7F4EE";
const CARD = "#FFFFFF";
const BORDER = "#E4DDCE";
const TEAL = "#3F6E64";
const TEAL_SOFT = "#DCE8E4";
const BRICK = "#B1503A";
const BRICK_SOFT = "#F3DED8";
const GOLD = "#B08A2E";

const TACTICS = [
  { id: "gaslighting", label: "Gaslighting", tell: "Attacks your memory, not the facts", script: "\u201cI know what I heard.\u201d" },
  { id: "goalposts", label: "Moving Goalposts", tell: "New condition appears after you meet the old one", script: "\u201cYou asked for X. I did X.\u201d" },
  { id: "lovebomb", label: "Love-Bombing / Withdrawal", tell: "Intensity arrives too fast, disappears without cause", script: "\u201cI don\u2019t need to earn back what I didn\u2019t cause.\u201d" },
  { id: "bandwagon", label: "Bandwagon Pressure", tell: "Vague, unnamed \u201ceveryone\u201d", script: "\u201cWho specifically?\u201d" },
  { id: "toneshift", label: "Aggressive Tone Shift", tell: "Reaction bigger than the issue", script: "\u201cNot while the volume\u2019s up.\u201d" },
  { id: "guilt", label: "Guilt-Tripping", tell: "Skips your point, goes to what you owe them", script: "\u201cThat doesn\u2019t change what I\u2019m able to do.\u201d" },
  { id: "silent", label: "Silent Treatment", tell: "Withdrawal with no signal or explanation", script: "\u201cI\u2019m not going to guess what I did wrong.\u201d" },
];
const TACTIC_MAP = Object.fromEntries(TACTICS.map((t) => [t.id, t]));

const OUTCOMES = ["Acknowledged", "Denied", "Escalated", "Just dropped"];
const RELATIONSHIPS = ["Partner", "Family", "Friend", "Coworker", "Other"];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function loadFont() {
  if (document.getElementById("rfr-fonts")) return;
  const link = document.createElement("link");
  link.id = "rfr-fonts";
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap";
  document.head.appendChild(link);
}

export default function RedFlagRadarApp() {
  const [ready, setReady] = useState(false);
  const [people, setPeople] = useState([]);
  const [entries, setEntries] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    loadFont();
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY, false);
        if (res && res.value) {
          const parsed = JSON.parse(res.value);
          setPeople(parsed.people || []);
          setEntries(parsed.entries || []);
          if ((parsed.people || []).length) setSelectedId(parsed.people[0].id);
        }
      } catch (e) {
        // no data yet — fine
      }
      setReady(true);
    })();
  }, []);

  const persist = useCallback(async (nextPeople, nextEntries) => {
    try {
      const result = await window.storage.set(
        STORAGE_KEY,
        JSON.stringify({ people: nextPeople, entries: nextEntries }),
        false
      );
      setSaveError(!result);
    } catch (e) {
      setSaveError(true);
    }
  }, []);

  function addPerson(name, relationship) {
    const p = { id: uid(), name, relationship };
    const next = [...people, p];
    setPeople(next);
    setSelectedId(p.id);
    setShowAddPerson(false);
    persist(next, entries);
  }

  function deletePerson(id) {
    const nextPeople = people.filter((p) => p.id !== id);
    const nextEntries = entries.filter((e) => e.personId !== id);
    setPeople(nextPeople);
    setEntries(nextEntries);
    if (selectedId === id) setSelectedId(nextPeople[0]?.id || null);
    persist(nextPeople, nextEntries);
  }

  function addEntry(entry) {
    const next = [{ ...entry, id: uid(), personId: selectedId, date: new Date().toISOString() }, ...entries];
    setEntries(next);
    setShowAddEntry(false);
    persist(people, next);
  }

  function deleteEntry(id) {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    persist(people, next);
  }

  const selectedPerson = people.find((p) => p.id === selectedId) || null;
  const personEntries = entries
    .filter((e) => e.personId === selectedId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const radarData = TACTICS.map((t) => ({
    tactic: t.label.split(" / ")[0],
    count: personEntries.filter((e) => e.tactic === t.id).length,
  }));
  const maxCount = Math.max(1, ...radarData.map((d) => d.count));

  return (
    <div
      style={{
        fontFamily: "'Inter', sans-serif",
        background: PAPER,
        color: INK,
        minHeight: "600px",
        display: "flex",
        borderRadius: "12px",
        overflow: "hidden",
        border: `1px solid ${BORDER}`,
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: "260px",
          flexShrink: 0,
          background: CARD,
          borderRight: `1px solid ${BORDER}`,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ padding: "20px 18px 14px" }}>
          <div
            style={{
              fontFamily: "'Fraunces', serif",
              fontWeight: 600,
              fontSize: "20px",
              letterSpacing: "-0.01em",
            }}
          >
            Red Flag Radar
          </div>
          <div style={{ fontSize: "11.5px", color: INK_SOFT, marginTop: "2px" }}>
            private pattern journal
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "4px 10px" }}>
          {people.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "10px 10px",
                borderRadius: "8px",
                border: "none",
                marginBottom: "4px",
                cursor: "pointer",
                background: selectedId === p.id ? TEAL_SOFT : "transparent",
                fontFamily: "inherit",
              }}
            >
              <div style={{ fontSize: "13.5px", fontWeight: 500, color: INK }}>{p.name}</div>
              <div style={{ fontSize: "11px", color: INK_SOFT }}>{p.relationship}</div>
            </button>
          ))}
          {ready && people.length === 0 && (
            <div style={{ fontSize: "12px", color: INK_SOFT, padding: "10px" }}>
              No one added yet.
            </div>
          )}
        </div>

        <div style={{ padding: "12px" }}>
          <button
            onClick={() => setShowAddPerson(true)}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "8px",
              border: `1px solid ${TEAL}`,
              background: "transparent",
              color: TEAL,
              fontWeight: 600,
              fontSize: "13px",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            + Add person
          </button>
        </div>

        <div style={{ padding: "0 16px 16px", fontSize: "10.5px", color: INK_SOFT, lineHeight: 1.5 }}>
          This is a private, self-authored journal — not a diagnostic tool. Data stays on your
          account only.
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: "24px 28px", overflowY: "auto" }}>
        {!selectedPerson ? (
          <EmptyState onAdd={() => setShowAddPerson(true)} ready={ready} />
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontFamily: "'Fraunces', serif", fontSize: "24px", fontWeight: 600 }}>
                  {selectedPerson.name}
                </div>
                <div style={{ fontSize: "12.5px", color: INK_SOFT, marginTop: "2px" }}>
                  {selectedPerson.relationship} &middot; {personEntries.length} logged{" "}
                  {personEntries.length === 1 ? "entry" : "entries"}
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  onClick={() => setShowAddEntry(true)}
                  style={{
                    padding: "9px 14px",
                    borderRadius: "8px",
                    border: "none",
                    background: TEAL,
                    color: "#fff",
                    fontWeight: 600,
                    fontSize: "13px",
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  + Log an entry
                </button>
                <button
                  onClick={() => deletePerson(selectedPerson.id)}
                  style={{
                    padding: "9px 12px",
                    borderRadius: "8px",
                    border: `1px solid ${BORDER}`,
                    background: "transparent",
                    color: INK_SOFT,
                    fontSize: "12.5px",
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  Remove
                </button>
              </div>
            </div>

            {/* Pattern Radar */}
            <div
              style={{
                marginTop: "20px",
                background: CARD,
                border: `1px solid ${BORDER}`,
                borderRadius: "12px",
                padding: "16px",
              }}
            >
              <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "2px" }}>
                Pattern Radar
              </div>
              <div style={{ fontSize: "11.5px", color: INK_SOFT, marginBottom: "6px" }}>
                Shape grows with repetition, not with any single moment.
              </div>
              {personEntries.length === 0 ? (
                <div style={{ fontSize: "12.5px", color: INK_SOFT, padding: "30px 0", textAlign: "center" }}>
                  Log your first entry to start seeing a shape here.
                </div>
              ) : (
                <div style={{ height: "260px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} outerRadius="72%">
                      <PolarGrid stroke={BORDER} />
                      <PolarAngleAxis
                        dataKey="tactic"
                        tick={{ fill: INK_SOFT, fontSize: 10.5, fontFamily: "Inter" }}
                      />
                      <Radar
                        dataKey="count"
                        stroke={BRICK}
                        fill={BRICK}
                        fillOpacity={0.32}
                        isAnimationActive={false}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div style={{ marginTop: "22px" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "10px" }}>
                Timeline
              </div>
              {personEntries.length === 0 && (
                <div style={{ fontSize: "12.5px", color: INK_SOFT }}>Nothing logged yet.</div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {personEntries.map((e) => (
                  <EntryCard key={e.id} entry={e} onDelete={() => deleteEntry(e.id)} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {showAddPerson && (
        <AddPersonModal onClose={() => setShowAddPerson(false)} onAdd={addPerson} />
      )}
      {showAddEntry && selectedPerson && (
        <AddEntryModal onClose={() => setShowAddEntry(false)} onSave={addEntry} />
      )}
      {saveError && (
        <div
          style={{
            position: "fixed",
            bottom: "16px",
            right: "16px",
            background: BRICK_SOFT,
            color: BRICK,
            padding: "10px 14px",
            borderRadius: "8px",
            fontSize: "12px",
          }}
        >
          Couldn't save changes — they may not persist.
        </div>
      )}
    </div>
  );
}

function EmptyState({ onAdd, ready }) {
  return (
    <div style={{ textAlign: "center", paddingTop: "80px", color: INK_SOFT }}>
      <div style={{ fontFamily: "'Fraunces', serif", fontSize: "20px", color: INK, marginBottom: "6px" }}>
        {ready ? "No one added yet" : "Loading\u2026"}
      </div>
      {ready && (
        <>
          <div style={{ fontSize: "13px", marginBottom: "16px" }}>
            Add someone you interact with to start tracking patterns.
          </div>
          <button
            onClick={onAdd}
            style={{
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              background: TEAL,
              color: "#fff",
              fontWeight: 600,
              fontSize: "13px",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            + Add person
          </button>
        </>
      )}
    </div>
  );
}

function EntryCard({ entry, onDelete }) {
  const tactic = entry.tactic && entry.tactic !== "unsure" ? TACTIC_MAP[entry.tactic] : null;
  const dateStr = new Date(entry.date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return (
    <div
      style={{
        background: CARD,
        border: `1px solid ${BORDER}`,
        borderRadius: "10px",
        padding: "14px 16px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", color: INK_SOFT }}>
          {dateStr}
        </div>
        <button
          onClick={onDelete}
          style={{ border: "none", background: "none", color: INK_SOFT, fontSize: "11px", cursor: "pointer" }}
        >
          delete
        </button>
      </div>
      <div style={{ fontSize: "13.5px", lineHeight: 1.5, marginBottom: "8px" }}>{entry.text}</div>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
        {tactic && (
          <span
            style={{
              background: BRICK_SOFT,
              color: BRICK,
              fontSize: "11px",
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: "999px",
            }}
          >
            {tactic.label}
          </span>
        )}
        {entry.outcome && (
          <span
            style={{
              background: "#EFEAE0",
              color: INK_SOFT,
              fontSize: "11px",
              padding: "3px 8px",
              borderRadius: "999px",
            }}
          >
            {entry.outcome}
          </span>
        )}
        {entry.feeling && (
          <span style={{ fontSize: "11px", color: INK_SOFT }}>felt: {entry.feeling}</span>
        )}
      </div>
      {tactic && (
        <div style={{ marginTop: "8px", fontSize: "11.5px", color: TEAL, fontStyle: "italic" }}>
          Script: {tactic.script}
        </div>
      )}
    </div>
  );
}

function ModalShell({ onClose, title, children }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(38,34,32,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: CARD,
          borderRadius: "14px",
          padding: "22px",
          width: "420px",
          maxWidth: "90vw",
          maxHeight: "85vh",
          overflowY: "auto",
          fontFamily: "'Inter', sans-serif",
          color: INK,
        }}
      >
        <div style={{ fontFamily: "'Fraunces', serif", fontSize: "17px", fontWeight: 600, marginBottom: "14px" }}>
          {title}
        </div>
        {children}
      </div>
    </div>
  );
}

function AddPersonModal({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState(RELATIONSHIPS[0]);
  return (
    <ModalShell onClose={onClose} title="Add person">
      <label style={{ fontSize: "12px", color: INK_SOFT }}>Name or nickname</label>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. J. or 'my manager'"
        style={inputStyle}
      />
      <label style={{ fontSize: "12px", color: INK_SOFT, marginTop: "12px", display: "block" }}>
        Relationship
      </label>
      <select value={relationship} onChange={(e) => setRelationship(e.target.value)} style={inputStyle}>
        {RELATIONSHIPS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <div style={{ display: "flex", gap: "8px", marginTop: "18px" }}>
        <button onClick={onClose} style={secondaryBtn}>
          Cancel
        </button>
        <button
          onClick={() => name.trim() && onAdd(name.trim(), relationship)}
          style={primaryBtn}
          disabled={!name.trim()}
        >
          Add
        </button>
      </div>
    </ModalShell>
  );
}

function AddEntryModal({ onClose, onSave }) {
  const [text, setText] = useState("");
  const [tactic, setTactic] = useState("");
  const [outcome, setOutcome] = useState(OUTCOMES[0]);
  const [feeling, setFeeling] = useState("");
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function getSuggestion() {
    if (!text.trim()) return;
    setLoading(true);
    setError(false);
    setSuggestion(null);
    try {
      const system =
        "You are a careful pattern-recognition assistant inside a private, personal journaling app about relationship dynamics. Given a first-person description of a single interaction, decide which of these tactics it most resembles, if any: gaslighting, goalposts (moving goalposts), lovebomb (love-bombing/withdrawal), bandwagon (bandwagon pressure), toneshift (aggressive tone shift), guilt (guilt-tripping), silent (silent treatment), or unsure (doesn't clearly match any, or reads as a normal one-off moment). Respond with ONLY minified JSON, no markdown fences, no preamble: {\"tactic\":\"<one id>\",\"confidence\":<0 to 1 float>,\"reasoning\":\"<one short plain sentence>\"}. Never claim certainty about another real person's character or intentions \u2014 describe only how the described interaction resembles a pattern.";
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 300,
          system,
          messages: [{ role: "user", content: text }],
        }),
      });
      const data = await response.json();
      const block = (data.content || []).find((b) => b.type === "text");
      const clean = (block?.text || "").replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setSuggestion(parsed);
      if (parsed.tactic && TACTIC_MAP[parsed.tactic]) setTactic(parsed.tactic);
    } catch (e) {
      setError(true);
    }
    setLoading(false);
  }

  return (
    <ModalShell onClose={onClose} title="Log an entry">
      <label style={{ fontSize: "12px", color: INK_SOFT }}>What happened (plain facts)</label>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        placeholder="Describe what was said or done, as plainly as you can."
        style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }}
      />

      <button
        onClick={getSuggestion}
        disabled={!text.trim() || loading}
        style={{
          marginTop: "8px",
          fontSize: "12px",
          color: TEAL,
          background: "none",
          border: `1px solid ${TEAL}`,
          borderRadius: "6px",
          padding: "6px 10px",
          cursor: text.trim() ? "pointer" : "default",
          opacity: text.trim() ? 1 : 0.5,
        }}
      >
        {loading ? "Thinking\u2026" : "Get AI pattern suggestion"}
      </button>

      {error && (
        <div style={{ fontSize: "11.5px", color: BRICK, marginTop: "6px" }}>
          Couldn't reach the AI suggestion right now — you can still tag it manually below.
        </div>
      )}

      {suggestion && !error && (
        <div
          style={{
            marginTop: "10px",
            background: TEAL_SOFT,
            borderRadius: "8px",
            padding: "10px 12px",
            fontSize: "12px",
          }}
        >
          <div style={{ fontWeight: 600 }}>
            {suggestion.tactic === "unsure"
              ? "No clear match"
              : `Resembles: ${TACTIC_MAP[suggestion.tactic]?.label}`}
            {typeof suggestion.confidence === "number" && (
              <span style={{ color: INK_SOFT, fontWeight: 400 }}>
                {" "}
                &middot; {Math.round(suggestion.confidence * 100)}% confidence
              </span>
            )}
          </div>
          <div style={{ color: INK_SOFT, marginTop: "3px" }}>{suggestion.reasoning}</div>
          <div style={{ color: INK_SOFT, marginTop: "5px", fontStyle: "italic" }}>
            This is a suggestion, not a verdict — one moment is never proof on its own.
          </div>
        </div>
      )}

      <label style={{ fontSize: "12px", color: INK_SOFT, marginTop: "14px", display: "block" }}>
        Tag it yourself (or adjust the suggestion)
      </label>
      <select value={tactic} onChange={(e) => setTactic(e.target.value)} style={inputStyle}>
        <option value="">No tag / not sure</option>
        {TACTICS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>

      <label style={{ fontSize: "12px", color: INK_SOFT, marginTop: "12px", display: "block" }}>
        How did it end?
      </label>
      <select value={outcome} onChange={(e) => setOutcome(e.target.value)} style={inputStyle}>
        {OUTCOMES.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>

      <label style={{ fontSize: "12px", color: INK_SOFT, marginTop: "12px", display: "block" }}>
        How did you feel after? (one word is fine)
      </label>
      <input value={feeling} onChange={(e) => setFeeling(e.target.value)} style={inputStyle} placeholder="e.g. drained" />

      <div style={{ display: "flex", gap: "8px", marginTop: "18px" }}>
        <button onClick={onClose} style={secondaryBtn}>
          Cancel
        </button>
        <button
          onClick={() =>
            text.trim() &&
            onSave({ text: text.trim(), tactic: tactic || "unsure", outcome, feeling: feeling.trim() })
          }
          style={primaryBtn}
          disabled={!text.trim()}
        >
          Save entry
        </button>
      </div>
    </ModalShell>
  );
}

const inputStyle = {
  width: "100%",
  padding: "9px 10px",
  borderRadius: "7px",
  border: `1px solid ${BORDER}`,
  fontSize: "13px",
  marginTop: "4px",
  background: PAPER,
  color: INK,
  fontFamily: "inherit",
  boxSizing: "border-box",
};

const primaryBtn = {
  flex: 1,
  padding: "10px",
  borderRadius: "8px",
  border: "none",
  background: TEAL,
  color: "#fff",
  fontWeight: 600,
  fontSize: "13px",
  cursor: "pointer",
  fontFamily: "inherit",
};

const secondaryBtn = {
  flex: 1,
  padding: "10px",
  borderRadius: "8px",
  border: `1px solid ${BORDER}`,
  background: "transparent",
  color: INK_SOFT,
  fontSize: "13px",
  cursor: "pointer",
  fontFamily: "inherit",
};
