import React, { useState, useMemo } from "react";
import { weeks } from "./Data"; // tus semanas y resultados

// ---------- Componente para agregar participantes ----------
function AddParticipantForm({ onAdd }) {
  const [name, setName] = useState("");
  return (
    <form
      className="flex flex-wrap gap-2 mb-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) {
          onAdd(name);
          setName("");
        }
      }}
    >
      <input
        className="px-3 py-2 rounded-xl border bg-white"
        placeholder="Nombre del participante"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button
        className="px-3 py-2 rounded-xl border bg-gray-900 text-white"
        type="submit"
      >
        Agregar
      </button>
    </form>
  );
}

// ---------- Componente para elegir ganador ----------
function PickRow({ participant, value, setValue, disabled, home, away }) {
  const base = "px-3 py-2 rounded-xl border text-sm";
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-gray-50 shadow">
      <div className="text-sm font-medium">{participant.name}</div>
      <div className="flex flex-wrap gap-2">
        <button
          disabled={disabled}
          onClick={() => setValue("away")}
          className={`${base} ${
            value === "away" ? "bg-gray-900 text-white" : "bg-white"
          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {away}
        </button>
        <button
          disabled={disabled}
          onClick={() => setValue("home")}
          className={`${base} ${
            value === "home" ? "bg-gray-900 text-white" : "bg-white"
          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {home}
        </button>
        <button
          disabled={disabled}
          onClick={() => setValue("tie")}
          className={`${base} ${
            value === "tie" ? "bg-gray-900 text-white" : "bg-white"
          } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          Empate
        </button>
      </div>
    </div>
  );
}

// ---------- APP PRINCIPAL ----------
function App() {
  const [participants, setParticipants] = useState([]);
  const [picks, setPicks] = useState({});

  const handleAddParticipant = (name) => {
    setParticipants([...participants, { name }]);
  };

  const handlePick = (weekIndex, gameIndex, participant, value) => {
    setPicks((prev) => ({
      ...prev,
      [weekIndex]: {
        ...(prev[weekIndex] || {}),
        [gameIndex]: {
          ...(prev[weekIndex]?.[gameIndex] || {}),
          [participant.name]: value,
        },
      },
    }));
  };

  // ---------- Calcular puntuación ----------
  const scores = useMemo(() => {
    const result = {};
    participants.forEach((p) => {
      result[p.name] = 0; // iniciar en 0 puntos
    });

    weeks.forEach((week, wi) => {
      week.games.forEach((game, gi) => {
        participants.forEach((p) => {
          const pick = picks[wi]?.[gi]?.[p.name];
          if (pick && game.result) {
            if (pick === game.result) {
              result[p.name] += 1; // 1 punto por acierto
            }
          }
        });
      });
    });

    return result;
  }, [participants, picks]);

  return (
    <div className="max-w-4xl mx-auto p-6 font-sans">
      <h1 className="text-2xl font-bold mb-4">🏈 Quiniela NFL 2025</h1>

      {/* Formulario de participantes */}
      <AddParticipantForm onAdd={handleAddParticipant} />

      {/* Tabla de puntuaciones */}
      {participants.length > 0 && (
        <div className="mb-8 p-4 rounded-2xl shadow bg-white">
          <h2 className="text-lg font-semibold mb-2">Puntuaciones</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-3 py-2 text-left">Participante</th>
                <th className="border px-3 py-2 text-center">Puntos</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p) => (
                <tr key={p.name}>
                  <td className="border px-3 py-2">{p.name}</td>
                  <td className="border px-3 py-2 text-center">
                    {scores[p.name]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Render de semanas y juegos */}
      {weeks.map((week, wi) => (
        <div key={wi} className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Semana {wi + 1}</h2>
          {week.games.map((game, gi) => (
            <div
              key={gi}
              className="mb-4 p-4 rounded-2xl shadow bg-white"
            >
              <div className="font-medium mb-2">
                {game.away} @ {game.home}
              </div>
              <div className="flex flex-col gap-2">
                {participants.map((p) => (
                  <PickRow
                    key={p.name}
                    participant={p}
                    value={picks[wi]?.[gi]?.[p.name] || ""}
                    setValue={(val) => handlePick(wi, gi, p, val)}
                    home={game.home}
                    away={game.away}
                    disabled={!!game.result} // si ya hay resultado, se bloquea
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default App;