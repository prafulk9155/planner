"use client";
export const MOODS = [
  { v: 1, label: "Hard", emoji: "😣" },
  { v: 2, label: "Low", emoji: "😕" },
  { v: 3, label: "Okay", emoji: "😐" },
  { v: 4, label: "Good", emoji: "🙂" },
  { v: 5, label: "Great", emoji: "😄" },
];

export default function MoodPicker({ value, onChange }) {
  return (
    <div className="row wrap">
      {MOODS.map((m) => (
        <button key={m.v} className={`pill ${value === m.v ? "on" : ""}`} onClick={() => onChange(value === m.v ? null : m.v)} title={m.label}>
          <span aria-hidden>{m.emoji}</span> {m.label}
        </button>
      ))}
    </div>
  );
}
