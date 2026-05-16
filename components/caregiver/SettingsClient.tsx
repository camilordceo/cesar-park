"use client";
import { useState } from "react";

export default function SettingsClient({ program }: { program: any }) {
  const [name, setName] = useState("César");
  const [caregiverName, setCaregiverName] = useState("Camilo");
  const [caregiverEmail, setCaregiverEmail] = useState("camilo@rentmies.com");
  const [day, setDay] = useState(program?.current_day ?? 1);
  const [busy, setBusy] = useState(false);

  async function createProgram() {
    setBusy(true);
    const r = await fetch("/api/program", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ patientName: name, caregiverName, caregiverEmail }),
    });
    setBusy(false);
    if (r.ok) location.reload();
  }

  async function updateDay() {
    setBusy(true);
    await fetch("/api/program", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ programId: program.id, currentDay: day }),
    });
    setBusy(false);
  }

  if (!program) {
    return (
      <div className="card max-w-lg">
        <h2 className="text-xl font-semibold mb-4">Crear el programa</h2>
        <label className="block mb-3">
          <span className="text-sm text-muted">Nombre del paciente</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input-big mt-1" />
        </label>
        <label className="block mb-3">
          <span className="text-sm text-muted">Tu nombre (cuidador)</span>
          <input value={caregiverName} onChange={(e) => setCaregiverName(e.target.value)} className="input-big mt-1" />
        </label>
        <label className="block mb-4">
          <span className="text-sm text-muted">Tu email</span>
          <input value={caregiverEmail} onChange={(e) => setCaregiverEmail(e.target.value)} className="input-big mt-1" />
        </label>
        <button onClick={createProgram} disabled={busy} className="btn-big">
          {busy ? "Creando…" : "Crear programa"}
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 max-w-lg">
      <div className="card">
        <h2 className="text-xl font-semibold mb-2">Programa activo</h2>
        <p className="text-sm text-muted mb-4">
          Iniciado el {new Date(program.start_date).toLocaleDateString("es-CO")}
        </p>
        <p className="mb-2"><strong>Paciente:</strong> {program.users?.name}</p>
        <p className="mb-2"><strong>Día actual:</strong> {program.current_day}</p>
        <p className="mb-2"><strong>Bloque:</strong> {program.current_block}</p>
        <p className="mb-2"><strong>Fase:</strong> {program.current_phase}</p>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-3">Saltar al día</h2>
        <p className="text-sm text-muted mb-3">Útil si te saltas un día o quieres adelantar para probar.</p>
        <div className="flex gap-3 items-end">
          <input
            type="number"
            min={1}
            max={90}
            value={day}
            onChange={(e) => setDay(parseInt(e.target.value, 10) || 1)}
            className="input-big w-32"
          />
          <button onClick={updateDay} disabled={busy} className="bg-primary text-white px-6 py-3 rounded-xl">
            {busy ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}
