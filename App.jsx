import { useState, useEffect, useRef } from "react";

// ─── Storage helpers (localStorage) ──────────────────────────────────────────
const storage = {
  get: (key) => {
    try { const v = localStorage.getItem(key); return v ? { value: v } : null; } catch { return null; }
  },
  set: (key, value) => {
    try { localStorage.setItem(key, value); return true; } catch { return null; }
  },
};

// ─── Data ────────────────────────────────────────────────────────────────────
const PHASES = [
  { label: "FASE 1 — Base", weeks: [1, 2], color: "#3B82F6" },
  { label: "FASE 2 — Progresión", weeks: [3, 4], color: "#8B5CF6" },
  { label: "FASE 3 — Consolidación", weeks: [5, 6], color: "#F59E0B" },
  { label: "FASE 4 — Puesta a punto", weeks: [7, 8], color: "#10B981" },
];

const SESSIONS_CONTENT = {
  Lunes: {
    f1: { title: "Flexiones + Fuerza Tren Superior", note: "Descanso entre series: 90 seg. Calidad sobre cantidad.", exercises: [
      { name: "Flexiones inclinadas (manos en mesa)", sets: "4", reps: "12-15", key: "Codos pegados al cuerpo" },
      { name: "Flexiones negativas (baja en 5 seg, ayúdate para subir)", sets: "4", reps: "5-6", key: "⭐ FUNDAMENTAL — controla la bajada" },
      { name: "Flexiones con tope (libro bajo el pecho)", sets: "3", reps: "8-10", key: "Toca el libro — S1 libro grueso, S2 más fino" },
      { name: "Fondos en silla (dips)", sets: "3", reps: "10-12", key: "Espalda pegada a la silla" },
      { name: "Plancha frontal", sets: "3", reps: "40 seg", key: "Core activado, cadera alineada" },
      { name: "Extensión de tríceps (banda o mancuerna)", sets: "3", reps: "15", key: "Codo fijo, movimiento limpio" },
    ]},
    f2: { title: "Flexiones Progresivas", note: "Descanso entre series: 90 seg.", exercises: [
      { name: "Flexiones con tope bajo (cuaderno / sin tope)", sets: "4", reps: "8-10", key: "S3: cuaderno fino. S4: sin tope" },
      { name: "Flexiones negativas (6 seg bajando)", sets: "4", reps: "6", key: "Más lentas que fase 1 — máximo control" },
      { name: "Flexiones estándar completas", sets: "3", reps: "Máx.", key: "Aunque sean 1 o 2 — calidad total" },
      { name: "Fondos en silla (dips)", sets: "4", reps: "12-15", key: "Aumentar reps respecto fase 1" },
      { name: "Flexiones diamante", sets: "3", reps: "8", key: "Codos muy pegados, rango completo" },
      { name: "Plancha con toque de hombro alterno", sets: "3", reps: "20 toques", key: "Estabilidad de core" },
    ]},
    f3: { title: "Flexiones en Volumen", note: "Descanso entre series: 90 seg.", exercises: [
      { name: "Flexiones estándar completas", sets: "5", reps: "Máx. (mín. 3)", key: "⭐ El ejercicio central del plan" },
      { name: "Flexiones negativas (7 seg bajando)", sets: "3", reps: "5", key: "Más lentas = más fuerza" },
      { name: "Flexiones diamante", sets: "4", reps: "8-10", key: "Rango total obligatorio" },
      { name: "Fondos en silla (dips)", sets: "4", reps: "15-18", key: "Aumentar reps" },
      { name: "Plancha con extensión de brazo alterna", sets: "3", reps: "12 c/lado", key: "Core y estabilidad" },
      { name: "Extensión de tríceps overhead", sets: "3", reps: "15", key: "Codo pegado a la cabeza" },
    ]},
    f4: { title: "Flexiones de Calidad", note: "Fase de puesta a punto. No aumentar carga, afinar técnica.", exercises: [
      { name: "Flexiones estándar completas", sets: "4", reps: "Máx. técnica perfecta", key: "⭐ Calidad total, nada de trampas" },
      { name: "Flexiones diamante", sets: "3", reps: "8-10", key: "Mantener" },
      { name: "Fondos en silla", sets: "3", reps: "15", key: "Mantener" },
      { name: "Plancha frontal", sets: "3", reps: "60 seg", key: "Mantener" },
    ]},
  },
  Martes: {
    f1: { title: "Carrera + Abdominales", note: "Primero carrera, luego abdominales sin descanso largo.", exercises: [
      { name: "🏃 Carrera continua suave", sets: "1", reps: "S1: 25 min · S2: 28 min", key: "Ritmo cómodo, puedes hablar. ~7'30\"-8'/km" },
      { name: "Crunches básicos", sets: "4", reps: "20", key: "Lento, sin tirar del cuello" },
      { name: "Elevación de piernas tumbado", sets: "3", reps: "15", key: "Lumbar pegada al suelo" },
      { name: "Plancha frontal", sets: "3", reps: "40 seg", key: "Respiración constante" },
      { name: "Bicicleta abdominal", sets: "3", reps: "20 (lentas)", key: "Codo al lado contrario" },
    ]},
    f2: { title: "Carrera con Intervalos + Abdominales", note: "Calentamiento 5 min suave antes de los intervalos.", exercises: [
      { name: "🏃 Calentamiento trote suave", sets: "1", reps: "5 min", key: "" },
      { name: "🏃 Intervalos ritmo medio", sets: "1", reps: "S3: 4x(3min+2min) · S4: 5x(3min+2min)", key: "Ritmo medio: 6'30\"-7'/km" },
      { name: "🏃 Enfriamiento trote suave", sets: "1", reps: "5 min", key: "" },
      { name: "Crunches con pausa arriba (1 seg)", sets: "4", reps: "20", key: "Contrae el abdomen al subir" },
      { name: "Elevación de piernas + cadera", sets: "3", reps: "12", key: "Sube la cadera al final" },
      { name: "Plancha frontal", sets: "4", reps: "50 seg", key: "+10 seg respecto fase 1" },
      { name: "Bicicleta abdominal", sets: "3", reps: "30", key: "Ritmo constante" },
      { name: "Abdominales cronometrados (simulacro)", sets: "1", reps: "2 min máx.", key: "⭐ Anota el resultado" },
    ]},
    f3: { title: "Carrera de Calidad + Abdominales", note: "Calentamiento y enfriamiento incluidos.", exercises: [
      { name: "🏃 Calentamiento trote suave", sets: "1", reps: "5 min", key: "" },
      { name: "🏃 Carrera a ritmo objetivo prueba", sets: "1", reps: "S5: 20 min · S6: 25 min", key: "~6'45\"/km — esfuerzo sostenido" },
      { name: "🏃 Enfriamiento trote suave", sets: "1", reps: "5 min", key: "" },
      { name: "Crunches explosivos", sets: "4", reps: "25", key: "Sube rápido, baja controlado" },
      { name: "Elevación de piernas", sets: "4", reps: "15", key: "Sin balanceo" },
      { name: "Plancha", sets: "4", reps: "60 seg", key: "Sin ceder la cadera" },
      { name: "Bicicleta abdominal rápida", sets: "4", reps: "40", key: "Ritmo sostenido" },
      { name: "Simulacro abdominales", sets: "1", reps: "2 min máx.", key: "⭐ Objetivo: 22+ reps" },
    ]},
    f4: { title: "Carrera Moderada + Abdominales", note: "No forzar — mantener el nivel.", exercises: [
      { name: "🏃 Carrera continua", sets: "1", reps: "25 min ritmo moderado", key: "No forzar" },
      { name: "Simulacro abdominales", sets: "3", reps: "2 min · 3 min descanso", key: "⭐ Anota cada serie" },
    ]},
  },
  Miércoles: {
    f1: { title: "Descanso Activo / Movilidad", note: "Elige una opción según cómo estés.", exercises: [
      { name: "OPCIÓN A — Carrera suave exterior", sets: "", reps: "25-35 min", key: "60-65% FCmax" },
      { name: "OPCIÓN A — Estiramientos dinámicos", sets: "", reps: "10 min", key: "" },
      { name: "OPCIÓN B — Yoga / Stretching completo", sets: "", reps: "30-40 min", key: "" },
      { name: "OPCIÓN B — Foam roller", sets: "", reps: "10 min", key: "Piernas, espalda y hombros" },
    ]},
    f2: { title: "Descanso Activo / Movilidad", note: "", exercises: [
      { name: "OPCIÓN A — Carrera suave exterior", sets: "", reps: "25-35 min", key: "60-65% FCmax" },
      { name: "OPCIÓN B — Yoga / Stretching completo", sets: "", reps: "30-40 min", key: "" },
      { name: "Foam roller", sets: "", reps: "10 min", key: "" },
    ]},
    f3: { title: "Descanso Activo / Movilidad", note: "", exercises: [
      { name: "OPCIÓN A — Carrera suave", sets: "", reps: "25-35 min", key: "" },
      { name: "OPCIÓN B — Stretching completo", sets: "", reps: "30-40 min", key: "" },
    ]},
    f4: { title: "Descanso Total", note: "", exercises: [
      { name: "😴 Descanso o paseo muy suave", sets: "", reps: "—", key: "" },
    ]},
  },
  Jueves: {
    f1: { title: "Flexiones + Core", note: "Énfasis en core.", exercises: [
      { name: "Flexiones inclinadas", sets: "4", reps: "12-15", key: "Codos pegados" },
      { name: "Flexiones negativas (5 seg bajando)", sets: "4", reps: "5-6", key: "⭐ Control total en la bajada" },
      { name: "Fondos en silla (dips)", sets: "3", reps: "10-12", key: "" },
      { name: "Plancha frontal", sets: "4", reps: "40 seg", key: "" },
      { name: "Plancha lateral", sets: "3", reps: "30 seg c/lado", key: "Cadera arriba" },
      { name: "Mountain climbers", sets: "3", reps: "30 seg", key: "Caderas abajo" },
      { name: "Elevaciones de piernas tumbado", sets: "3", reps: "15-20", key: "Lumbar en suelo" },
    ]},
    f2: { title: "Flexiones + Core", note: "", exercises: [
      { name: "Flexiones con tope bajo", sets: "4", reps: "8-10", key: "S3: tope fino. S4: sin tope" },
      { name: "Flexiones negativas (6 seg)", sets: "3", reps: "6", key: "" },
      { name: "Flexiones estándar completas", sets: "3", reps: "Máx.", key: "⭐ Las que puedas con calidad" },
      { name: "Plancha frontal", sets: "4", reps: "50 seg", key: "" },
      { name: "Plancha lateral", sets: "3", reps: "35 seg c/lado", key: "" },
      { name: "Mountain climbers", sets: "3", reps: "35 seg", key: "" },
    ]},
    f3: { title: "Flexiones + Core", note: "", exercises: [
      { name: "Flexiones estándar completas", sets: "4", reps: "Máx.", key: "⭐ Rango completo obligatorio" },
      { name: "Flexiones negativas (7 seg)", sets: "3", reps: "5", key: "" },
      { name: "Plancha frontal", sets: "4", reps: "60 seg", key: "" },
      { name: "Plancha lateral", sets: "3", reps: "40 seg c/lado", key: "" },
      { name: "Elevación de piernas", sets: "3", reps: "15", key: "" },
      { name: "Bicicleta abdominal", sets: "3", reps: "40", key: "" },
    ]},
    f4: { title: "Flexiones de Calidad + Core", note: "Mantener.", exercises: [
      { name: "Flexiones estándar completas", sets: "3", reps: "Máx. técnica perfecta", key: "⭐ Solo calidad" },
      { name: "Plancha frontal", sets: "3", reps: "60 seg", key: "" },
      { name: "Plancha lateral", sets: "2", reps: "40 seg c/lado", key: "" },
    ]},
  },
  Viernes: {
    f1: { title: "Circuito + Simulacro Parcial", note: "3 rondas: 40 seg trabajo / 20 seg descanso. 2 min entre rondas.", exercises: [
      { name: "Flexiones inclinadas", sets: "3R", reps: "40 seg", key: "Circuito" },
      { name: "Sentadillas", sets: "3R", reps: "40 seg", key: "Circuito" },
      { name: "Fondos en silla", sets: "3R", reps: "40 seg", key: "Circuito" },
      { name: "Mountain climbers", sets: "3R", reps: "40 seg", key: "Circuito" },
      { name: "Crunches", sets: "3R", reps: "40 seg", key: "Circuito" },
      { name: "Jumping jacks", sets: "3R", reps: "40 seg", key: "Circuito" },
      { name: "— SIMULACRO (tras 5 min descanso) —", sets: "", reps: "", key: "" },
      { name: "Test abdominales", sets: "1", reps: "2 min máx.", key: "⭐ ANOTA el resultado" },
      { name: "Circuito de agilidad", sets: "3 intentos", reps: "", key: "⭐ ANOTA el mejor tiempo" },
    ]},
    f2: { title: "Circuito Completo + Simulacro", note: "4 rondas: 40 seg / 15 seg descanso. 90 seg entre rondas.", exercises: [
      { name: "Flexiones estándar", sets: "4R", reps: "40 seg", key: "Las que puedas — sin trampa" },
      { name: "Sentadillas con salto", sets: "4R", reps: "40 seg", key: "" },
      { name: "Fondos en silla", sets: "4R", reps: "40 seg", key: "" },
      { name: "Mountain climbers", sets: "4R", reps: "40 seg", key: "" },
      { name: "Crunches rápidos", sets: "4R", reps: "40 seg", key: "" },
      { name: "Burpees", sets: "4R", reps: "40 seg", key: "" },
      { name: "— SIMULACRO (tras 5 min descanso) —", sets: "", reps: "", key: "" },
      { name: "Test flexiones estándar", sets: "1", reps: "2 min máx.", key: "⭐ ANOTA" },
      { name: "Test abdominales", sets: "1", reps: "2 min máx.", key: "⭐ ANOTA" },
      { name: "Circuito de agilidad", sets: "3 intentos", reps: "", key: "⭐ ANOTA el mejor" },
    ]},
    f3: { title: "Simulacro Completo de Pruebas", note: "⭐ Replica las condiciones reales.", exercises: [
      { name: "1. Circuito de agilidad", sets: "2 intentos", reps: "", key: "⭐ ANOTA" },
      { name: "2. Flexiones estándar", sets: "1", reps: "2 min máx.", key: "⭐ ANOTA" },
      { name: "3. Abdominales", sets: "1", reps: "2 min máx.", key: "⭐ ANOTA" },
      { name: "4. Carrera 2000m", sets: "1", reps: "Tiempo real", key: "⭐ ANOTA" },
    ]},
    f4: { title: "Simulacro Final Oficial", note: "Trata este día como el día real.", exercises: [
      { name: "1. Circuito de agilidad", sets: "2 intentos", reps: "", key: "⭐ ANOTA" },
      { name: "2. Flexiones estándar", sets: "1", reps: "2 min máx.", key: "⭐ ANOTA" },
      { name: "3. Abdominales", sets: "1", reps: "2 min máx.", key: "⭐ ANOTA" },
      { name: "4. Carrera 2000m", sets: "1", reps: "Tiempo real", key: "⭐ ANOTA" },
    ]},
  },
  Sábado: {
    f1: { title: "Carrera Larga Suave", note: "", exercises: [
      { name: "🏃 Carrera continua suave", sets: "1", reps: "35 min", key: "Ritmo conversacional" },
      { name: "Estiramientos post-carrera", sets: "", reps: "10-12 min", key: "" },
    ]},
    f2: { title: "Carrera Continua", note: "", exercises: [
      { name: "🏃 Carrera continua", sets: "1", reps: "S3: 35 min · S4: 38 min", key: "Ritmo moderado" },
      { name: "Estiramientos", sets: "", reps: "10 min", key: "" },
    ]},
    f3: { title: "Carrera Larga", note: "", exercises: [
      { name: "🏃 Carrera continua suave", sets: "1", reps: "S5: 40 min · S6: 45 min", key: "Ritmo suave" },
      { name: "Estiramientos", sets: "", reps: "12 min", key: "" },
    ]},
    f4: { title: "Carrera Suave / Activación", note: "", exercises: [
      { name: "🏃 S7: Carrera suave", sets: "1", reps: "30 min", key: "" },
      { name: "🏃 S8: Trote suave + movilidad", sets: "1", reps: "20 min", key: "" },
      { name: "Estiramientos completos", sets: "", reps: "15 min", key: "" },
    ]},
  },
  Domingo: {
    f1: { title: "Descanso Total", note: "", exercises: [{ name: "😴 Descanso completo", sets: "", reps: "", key: "" }] },
    f2: { title: "Descanso Total", note: "", exercises: [{ name: "😴 Descanso completo", sets: "", reps: "", key: "" }] },
    f3: { title: "Descanso Total", note: "", exercises: [{ name: "😴 Descanso completo", sets: "", reps: "", key: "" }] },
    f4: { title: "Descanso Total", note: "", exercises: [{ name: "😴 Descanso completo", sets: "", reps: "", key: "" }] },
  },
};

const WARMUP = [
  { name: "Rotaciones de cuello", reps: "10 c/lado" },
  { name: "Rotaciones de hombros", reps: "15 adelante/atrás" },
  { name: "Rotaciones de muñecas y codos", reps: "15" },
  { name: "Trote suave en el sitio", reps: "90 seg" },
  { name: "Jumping jacks", reps: "30" },
  { name: "Plancha estática", reps: "30 seg" },
  { name: "Flexiones inclinadas en pared (4 seg bajando)", reps: "8" },
];

const DAYS_ORDER = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const SESSIONS = {
  Lunes:     { icon: "💪", color: "#3B82F6" },
  Martes:    { icon: "🏃", color: "#10B981" },
  Miércoles: { icon: "🧘", color: "#6B7280" },
  Jueves:    { icon: "💪", color: "#8B5CF6" },
  Viernes:   { icon: "🎯", color: "#F59E0B" },
  Sábado:    { icon: "🏃", color: "#10B981" },
  Domingo:   { icon: "😴", color: "#374151" },
};
const MINS = { flexiones: 6, abdominales: 17, carrera: "13:54", agilidad: 17.8 };

function getPhaseKey(week) {
  if (week <= 2) return "f1";
  if (week <= 4) return "f2";
  if (week <= 6) return "f3";
  return "f4";
}
function getPhase(week) { return PHASES[Math.ceil(week / 2) - 1] || PHASES[0]; }
function timeToSecs(t) {
  if (!t) return null;
  const p = t.split(":").map(Number);
  return p.length === 2 ? p[0] * 60 + p[1] : null;
}

// ─── AI Adaptation ────────────────────────────────────────────────────────────
async function fetchAdaptation(sessionContent, recentHistory, feeling) {
  const historyText = recentHistory.length === 0
    ? "Sin sesiones previas registradas."
    : recentHistory.map(h =>
        `Semana ${h.week} ${h.day}:\n` +
        Object.entries(h.exLogs || {})
          .filter(([, v]) => v?.trim())
          .map(([i, v]) => `  - ${sessionContent.exercises[parseInt(i)]?.name || "ejercicio " + i}: ${v}`)
          .join("\n") +
        (h.feeling ? `\n  Sensación: ${h.feeling}` : "")
      ).join("\n\n");

  const exerciseList = sessionContent.exercises
    .filter(ex => !ex.name.startsWith("—"))
    .map((ex, i) => `${i}. ${ex.name} — Plan: ${ex.sets ? ex.sets + " series" : ""} ${ex.reps ? "x " + ex.reps : ""}`)
    .join("\n");

  const prompt = `Eres un entrenador personal experto preparando a alguien para unas pruebas de acceso físico. Su nivel actual: flexiones normales con rango incompleto (objetivo: hacer 6 completas), abdominales en el mínimo (17), carrera 2000m en 13:32 (límite 13:54).

SESIÓN DE HOY: ${sessionContent.title}
Ejercicios del plan base:
${exerciseList}

HISTORIAL RECIENTE DE ESTA MISMA SESIÓN:
${historyText}

${feeling ? `Sensación declarada hoy: ${feeling}` : ""}

Analiza el historial y adapta los ejercicios. Si no hay historial, mantén el plan base.
Reglas de adaptación:
- Si superó el objetivo claramente: sube reps/series ~10-15%
- Si llegó al objetivo justo: mantén con pequeño incremento
- Si no llegó al objetivo o indicó que fue "Duro": baja ligeramente o mantén
- Nunca subas más de 20% de golpe
- Para planchas y tiempos: incrementa de 5 en 5 segundos máximo
- Si hay muy poco historial (1 sesión), sé conservador en los cambios

Responde SOLO con JSON válido, sin texto adicional, sin backticks:
{
  "adaptations": [
    {
      "index": 0,
      "sets": "4",
      "reps": "14-16",
      "delta": "up",
      "reason": "Motivo breve en español (max 8 palabras)"
    }
  ],
  "sessionNote": "Nota motivacional personalizada de 1-2 frases en español"
}

Solo incluye ejercicios que tengan sets o reps. delta: "up" si subes, "down" si bajas, "same" si mantienes.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }]
    })
  });

  const data = await response.json();
  const text = data.content?.find(c => c.type === "text")?.text || "";
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

// ─── Exercise Card ────────────────────────────────────────────────────────────
function ExerciseCard({ ex, index, exLog, adaptation, onLogChange, autoSave }) {
  const isSeparator = ex.name.startsWith("—");
  const isOption = ex.name.startsWith("OPCIÓN");
  const isStar = ex.key?.includes("⭐");
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef(null);

  if (isSeparator) return (
    <div style={{ textAlign: "center", fontSize: 12, color: "#F59E0B", fontWeight: 700, padding: "8px 0" }}>
      {ex.name}
    </div>
  );

  const hasLog = exLog?.trim().length > 0;
  const isUp = adaptation?.delta === "up";
  const isDown = adaptation?.delta === "down";
  const adapted = isUp || isDown;
  const displaySets = adaptation?.sets || ex.sets;
  const displayReps = adaptation?.reps || ex.reps;

  return (
    <div style={{
      background: "#0F172A", borderRadius: 12, overflow: "hidden",
      borderLeft: isStar ? "3px solid #F59E0B" : isOption ? "3px solid #8B5CF6" : adapted ? `3px solid ${isUp ? "#10B981" : "#F59E0B"}` : "3px solid #1E293B",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "11px 14px", cursor: "pointer" }}
        onClick={() => { setExpanded(!expanded); setTimeout(() => inputRef.current?.focus(), 80); }}>
        <div style={{
          width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1,
          background: hasLog ? "#0F2D1F" : "#1E293B",
          border: `1.5px solid ${hasLog ? "#10B981" : "#334155"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, color: "#10B981",
        }}>
          {hasLog ? "✓" : ""}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#F1F5F9" }}>{ex.name}</div>
          {ex.key && <div style={{ fontSize: 11, color: isStar ? "#F59E0B" : "#64748B", marginTop: 2 }}>{ex.key}</div>}
          {adaptation?.reason && adapted && (
            <div style={{ fontSize: 10, color: isUp ? "#34D399" : "#FBBF24", marginTop: 3, fontStyle: "italic" }}>
              {isUp ? "↑" : "↓"} {adaptation.reason}
            </div>
          )}
          {hasLog && <div style={{ fontSize: 12, color: "#10B981", marginTop: 4, fontWeight: 600 }}>✏️ {exLog}</div>}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0, minWidth: 60 }}>
          {displaySets && (
            <div style={{ fontSize: 12, fontWeight: 700, color: isUp ? "#34D399" : isDown ? "#FBBF24" : "#38BDF8" }}>
              {displaySets}{adapted && <span style={{ fontSize: 9, marginLeft: 2 }}>{isUp ? "↑" : "↓"}</span>}
            </div>
          )}
          {displayReps && (
            <div style={{ fontSize: 11, color: isUp ? "#34D399" : isDown ? "#FBBF24" : "#64748B" }}>
              {displayReps !== ex.reps
                ? <><span style={{ textDecoration: "line-through", color: "#475569", marginRight: 3 }}>{ex.reps}</span>{displayReps}</>
                : displayReps}
            </div>
          )}
          <div style={{ fontSize: 10, color: expanded ? "#38BDF8" : "#334155", marginTop: 4 }}>{expanded ? "▲" : "✏️"}</div>
        </div>
      </div>

      {expanded && (
        <div style={{ padding: "0 14px 12px", borderTop: "1px solid #1E293B" }}>
          <div style={{ fontSize: 11, color: "#64748B", marginBottom: 6, marginTop: 8 }}>¿Qué has realizado?</div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={inputRef}
              value={exLog || ""}
              onChange={e => onLogChange(index, e.target.value)}
              onBlur={autoSave}
              placeholder={displaySets && displayReps ? `ej: ${displaySets}x${displayReps}` : "ej: completado, 35 seg..."}
              style={{ flex: 1, background: "#1E293B", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#F1F5F9", fontSize: 13, outline: "none", fontFamily: "inherit" }}
            />
            {exLog && (
              <button onClick={() => { onLogChange(index, ""); autoSave(); }} style={{ background: "#2D0F0F", border: "1px solid #3F1515", borderRadius: 8, color: "#EF4444", fontSize: 13, padding: "0 10px", cursor: "pointer" }}>✕</button>
            )}
          </div>
          {displaySets && displayReps && (
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              {[`${displaySets}x${displayReps}`, "completado", "parcial"].map(s => (
                <button key={s} onClick={() => { onLogChange(index, s); autoSave(); setExpanded(false); }}
                  style={{ fontSize: 11, padding: "4px 10px", borderRadius: 20, cursor: "pointer", background: "#1E293B", border: "1px solid #334155", color: "#94A3B8", fontFamily: "inherit" }}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ value, min, isTime, isAgility }) {
  if (!value && value !== 0) return <span style={{ color: "#6B7280", fontSize: 12 }}>—</span>;
  const ok = isTime ? timeToSecs(value) <= timeToSecs(min) : isAgility ? parseFloat(value) <= parseFloat(min) : parseInt(value) >= parseInt(min);
  return (
    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: ok ? "#D1FAE5" : "#FEE2E2", color: ok ? "#065F46" : "#991B1B" }}>
      {ok ? "✓ OK" : "✗ NO"}
    </span>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [logs, setLogs] = useState({});
  const [view, setView] = useState("week");
  const [currentWeek, setCurrentWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState(null);
  const [modalTab, setModalTab] = useState("session");
  const [form, setForm] = useState({});
  const [saved, setSaved] = useState(false);
  const [adapting, setAdapting] = useState(false);
  const [adaptationData, setAdaptationData] = useState(null);
  const [adaptError, setAdaptError] = useState(false);

  useEffect(() => {
    const r = storage.get("training_logs_v4");
    if (r) { try { setLogs(JSON.parse(r.value)); } catch {} }
  }, []);

  function persistLogs(newLogs) {
    setLogs(newLogs);
    storage.set("training_logs_v4", JSON.stringify(newLogs));
  }

  function getKey(week, day) { return `w${week}_${day}`; }
  function getDayStatus(week, day) {
    const e = logs[getKey(week, day)];
    if (!e) return "empty";
    if (e.done === "no") return "skipped";
    if (e.done === "yes") return "done";
    return "partial";
  }

  function getRecentHistory(day, upToWeek) {
    const history = [];
    for (let w = upToWeek - 1; w >= 1 && history.length < 3; w--) {
      const entry = logs[getKey(w, day)];
      if (entry?.done === "yes" && entry.exLogs && Object.keys(entry.exLogs).length > 0) {
        history.push({ week: w, day, ...entry });
      }
    }
    return history;
  }

  async function openDay(day) {
    const existing = logs[getKey(currentWeek, day)] || {};
    setForm(existing);
    setSelectedDay(day);
    setModalTab("session");
    setSaved(false);
    setAdaptationData(null);
    setAdaptError(false);

    const isRestDay = day === "Domingo" || day === "Miércoles";
    if (!isRestDay) {
      const sc = SESSIONS_CONTENT[day]?.[getPhaseKey(currentWeek)];
      const history = getRecentHistory(day, currentWeek);
      if (history.length > 0 && sc) {
        setAdapting(true);
        try {
          const result = await fetchAdaptation(sc, history, existing.feeling);
          setAdaptationData(result);
        } catch { setAdaptError(true); }
        finally { setAdapting(false); }
      }
    }
  }

  function autoSaveForm(newForm) {
    const updated = { ...logs, [getKey(currentWeek, selectedDay)]: { ...newForm, savedAt: new Date().toISOString() } };
    persistLogs(updated);
  }

  function updateExLog(index, value) {
    const newForm = { ...form, exLogs: { ...(form.exLogs || {}), [index]: value } };
    setForm(newForm);
  }

  function saveDay() {
    const updated = { ...logs, [getKey(currentWeek, selectedDay)]: { ...form, savedAt: new Date().toISOString() } };
    persistLogs(updated);
    setSaved(true);
    setTimeout(() => { setSelectedDay(null); setSaved(false); }, 800);
  }

  function countFilledEx(day, week) {
    const e = logs[getKey(week, day)];
    return e?.exLogs ? Object.values(e.exLogs).filter(v => v?.trim()).length : 0;
  }

  const phase = getPhase(currentWeek);
  const phaseKey = getPhaseKey(currentWeek);
  const sessionContent = selectedDay ? SESSIONS_CONTENT[selectedDay]?.[phaseKey] : null;
  const adaptMap = {};
  if (adaptationData?.adaptations) adaptationData.adaptations.forEach(a => { adaptMap[a.index] = a; });
  const hasAdaptations = Object.values(adaptMap).some(a => a.delta !== "same");

  const progressData = [1,2,3,4,5,6,7,8].map(w => {
    const e = logs[getKey(w, "Viernes")];
    return { week: w, flexiones: e?.flexiones||null, abdominales: e?.abdominales||null, carrera: e?.carrera||null, agilidad: e?.agilidad||null };
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0F172A", fontFamily: "'DM Sans','Segoe UI',sans-serif", color: "#F1F5F9", paddingBottom: 60 }}>

      {/* HEADER */}
      <div style={{ background: "linear-gradient(135deg,#1E293B 0%,#0F172A 100%)", borderBottom: "1px solid #1E293B", padding: "20px 24px 0" }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 22 }}>🏋️</span>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5, color: "#F8FAFC" }}>Seguimiento Diario</div>
              <div style={{ fontSize: 11, color: "#64748B", letterSpacing: 1, textTransform: "uppercase" }}>Pruebas de Acceso — 8 Semanas</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 4, marginTop: 16 }}>
            {[["week","📅 Semana"],["history","📋 Historial"],["progress","📈 Progreso"]].map(([v,label]) => (
              <button key={v} onClick={() => setView(v)} style={{
                padding: "8px 16px", fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
                borderRadius: "8px 8px 0 0",
                background: view === v ? "#1E293B" : "transparent",
                color: view === v ? "#38BDF8" : "#64748B",
                borderBottom: view === v ? "2px solid #38BDF8" : "2px solid transparent",
              }}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "24px 16px" }}>

        {/* WEEK */}
        {view === "week" && <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <button onClick={() => setCurrentWeek(Math.max(1, currentWeek - 1))} style={{ background: "#1E293B", border: "1px solid #334155", color: "#94A3B8", width: 36, height: 36, borderRadius: 10, cursor: "pointer", fontSize: 16 }}>‹</button>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#F8FAFC" }}>Semana {currentWeek}</div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: phase.color, marginTop: 2 }}>{phase.label}</div>
            </div>
            <button onClick={() => setCurrentWeek(Math.min(8, currentWeek + 1))} style={{ background: "#1E293B", border: "1px solid #334155", color: "#94A3B8", width: 36, height: 36, borderRadius: 10, cursor: "pointer", fontSize: 16 }}>›</button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {DAYS_ORDER.map(d => {
              const s = SESSIONS[d];
              const status = getDayStatus(currentWeek, d);
              const entry = logs[getKey(currentWeek, d)];
              const isRestDay = d === "Domingo";
              const sc = SESSIONS_CONTENT[d]?.[phaseKey];
              const filledEx = countFilledEx(d, currentWeek);
              const totalEx = sc?.exercises?.filter(e => !e.name.startsWith("—")).length || 0;
              const hasHistory = getRecentHistory(d, currentWeek).length > 0;
              return (
                <div key={d} onClick={() => openDay(d)} style={{
                  background: "#1E293B",
                  border: `1px solid ${status === "done" ? "#1E3A5F" : status === "skipped" ? "#3F1515" : "#1E293B"}`,
                  borderRadius: 14, padding: "14px 18px", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 14, position: "relative", overflow: "hidden"
                }}>
                  {status === "done" && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "#10B981", borderRadius: "3px 0 0 3px" }} />}
                  {status === "skipped" && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "#EF4444", borderRadius: "3px 0 0 3px" }} />}
                  {filledEx > 0 && status === "empty" && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: "#38BDF8", borderRadius: "3px 0 0 3px" }} />}
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: "#0F172A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, opacity: isRestDay ? 0.4 : 1 }}>{s.icon}</div>
                  <div style={{ flex: 1, opacity: isRestDay ? 0.4 : 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 15, color: "#F1F5F9" }}>{d}</span>
                      {hasHistory && !isRestDay && status !== "done" && (
                        <span style={{ fontSize: 9, background: "#1E3A5F", color: "#38BDF8", padding: "1px 6px", borderRadius: 20, fontWeight: 700 }}>IA</span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: "#64748B", marginTop: 1 }}>{sc?.title || "—"}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {status === "done" && <span style={{ fontSize: 11, color: "#10B981", fontWeight: 700 }}>✓ HECHO</span>}
                    {status === "skipped" && <span style={{ fontSize: 11, color: "#EF4444", fontWeight: 700 }}>✗ NO</span>}
                    {status === "empty" && filledEx === 0 && !isRestDay && <span style={{ fontSize: 11, color: "#475569" }}>Ver →</span>}
                    {filledEx > 0 && status === "empty" && <span style={{ fontSize: 11, color: "#38BDF8", fontWeight: 700 }}>{filledEx}/{totalEx} ✏️</span>}
                    {d === "Viernes" && entry?.done === "yes" && (
                      <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 3 }}>
                        {entry.flexiones && `${entry.flexiones} flex`}{entry.abdominales && ` · ${entry.abdominales} abd`}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {(() => {
            const done = DAYS_ORDER.filter(d => getDayStatus(currentWeek, d) === "done").length;
            const pct = Math.round((done / 5) * 100);
            return (
              <div style={{ marginTop: 20, background: "#1E293B", borderRadius: 14, padding: "14px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: "#94A3B8", fontWeight: 600 }}>Progreso semana {currentWeek}</span>
                  <span style={{ fontSize: 13, color: "#38BDF8", fontWeight: 700 }}>{done}/5 sesiones</span>
                </div>
                <div style={{ background: "#0F172A", borderRadius: 99, height: 6 }}>
                  <div style={{ width: `${pct}%`, height: 6, borderRadius: 99, background: pct === 100 ? "#10B981" : "#38BDF8", transition: "width 0.4s" }} />
                </div>
              </div>
            );
          })()}
        </>}

        {/* HISTORY */}
        {view === "history" && <>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 16, color: "#F8FAFC" }}>Historial completo</div>
          {[1,2,3,4,5,6,7,8].map(w => {
            const ph = getPhase(w);
            const weekEntries = DAYS_ORDER.filter(d => logs[getKey(w, d)]);
            if (!weekEntries.length) return (
              <div key={w} style={{ background: "#1E293B", borderRadius: 12, padding: "12px 16px", marginBottom: 8, opacity: 0.4 }}>
                <div style={{ fontSize: 13, color: "#64748B" }}>Semana {w} — Sin registros</div>
              </div>
            );
            return (
              <div key={w} style={{ background: "#1E293B", borderRadius: 14, padding: "14px 16px", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#F8FAFC" }}>Semana {w}</div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: ph.color, textTransform: "uppercase", letterSpacing: 0.8 }}>{ph.label}</div>
                </div>
                {weekEntries.map(d => {
                  const entry = logs[getKey(w, d)];
                  const s = SESSIONS[d];
                  const sc = SESSIONS_CONTENT[d]?.[getPhaseKey(w)];
                  const exLogsEntries = Object.entries(entry.exLogs || {}).filter(([, v]) => v?.trim());
                  return (
                    <div key={d} style={{ padding: "9px 0", borderTop: "1px solid #0F172A" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 16 }}>{s.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "#CBD5E1" }}>{d}</div>
                          {entry.feeling && <div style={{ fontSize: 11, color: "#64748B" }}>{entry.feeling}</div>}
                        </div>
                        <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "flex-end" }}>
                          {entry.done === "no" ? <span style={{ fontSize: 11, color: "#EF4444", fontWeight: 700 }}>No realizado</span> : <>
                            {entry.flexiones && <span style={{ fontSize: 11, background: "#1E3A5F", color: "#38BDF8", padding: "2px 7px", borderRadius: 20, fontWeight: 600 }}>{entry.flexiones} flex</span>}
                            {entry.abdominales && <span style={{ fontSize: 11, background: "#1E3A5F", color: "#38BDF8", padding: "2px 7px", borderRadius: 20, fontWeight: 600 }}>{entry.abdominales} abd</span>}
                            {entry.carrera && <span style={{ fontSize: 11, background: "#1E2B1F", color: "#34D399", padding: "2px 7px", borderRadius: 20, fontWeight: 600 }}>{entry.carrera}</span>}
                            {entry.agilidad && <span style={{ fontSize: 11, background: "#2D1B4E", color: "#A78BFA", padding: "2px 7px", borderRadius: 20, fontWeight: 600 }}>{entry.agilidad}"</span>}
                            {exLogsEntries.length > 0 && <span style={{ fontSize: 11, background: "#1E293B", color: "#64748B", padding: "2px 7px", borderRadius: 20 }}>{exLogsEntries.length} ejerc.</span>}
                            {!entry.flexiones && !entry.abdominales && !entry.carrera && !entry.agilidad && exLogsEntries.length === 0 && <span style={{ fontSize: 11, color: "#10B981", fontWeight: 700 }}>✓ Realizado</span>}
                          </>}
                        </div>
                      </div>
                      {exLogsEntries.length > 0 && (
                        <div style={{ marginTop: 8, marginLeft: 26, display: "flex", flexDirection: "column", gap: 3 }}>
                          {exLogsEntries.map(([idx, val]) => (
                            <div key={idx} style={{ display: "flex", gap: 8 }}>
                              <span style={{ fontSize: 11, color: "#475569", flex: 1 }}>{sc?.exercises?.[parseInt(idx)]?.name || ""}</span>
                              <span style={{ fontSize: 11, color: "#10B981", fontWeight: 600 }}>✏️ {val}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {entry.notes && <div style={{ fontSize: 11, color: "#475569", marginTop: 4, marginLeft: 26, fontStyle: "italic" }}>{entry.notes}</div>}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </>}

        {/* PROGRESS */}
        {view === "progress" && <>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 4, color: "#F8FAFC" }}>Evolución de marcas</div>
          <div style={{ fontSize: 12, color: "#64748B", marginBottom: 20 }}>Basado en los simulacros de cada viernes</div>
          {[
            { key: "flexiones", label: "Flexiones", unit: "reps", min: 6, color: "#38BDF8", icon: "💪" },
            { key: "abdominales", label: "Abdominales (2 min)", unit: "reps", min: 17, color: "#A78BFA", icon: "🔥" },
            { key: "carrera", label: "Carrera 2000m", unit: "min", min: "13:54", color: "#34D399", icon: "🏃", isTime: true },
            { key: "agilidad", label: "Circuito agilidad", unit: "seg", min: 17.8, color: "#F59E0B", icon: "⚡", isAgility: true },
          ].map(({ key, label, unit, min, color, icon, isTime, isAgility }) => {
            const data = progressData.filter(d => d[key]);
            return (
              <div key={key} style={{ background: "#1E293B", borderRadius: 14, padding: 16, marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 18 }}>{icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: "#F1F5F9" }}>{label}</div>
                    <div style={{ fontSize: 11, color: "#64748B" }}>Mínimo: <span style={{ color: "#F87171", fontWeight: 700 }}>{isTime ? min : `${min} ${unit}`}</span></div>
                  </div>
                  {data.length > 0 && (
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color }}>{data[data.length - 1][key]}{!isTime && ` ${unit}`}</div>
                      <div style={{ fontSize: 10, color: "#64748B" }}>último</div>
                    </div>
                  )}
                </div>
                {data.length === 0
                  ? <div style={{ fontSize: 12, color: "#475569", textAlign: "center", padding: "10px 0" }}>Sin datos — registra los viernes</div>
                  : <div style={{ display: "flex", gap: 6, alignItems: "flex-end", height: 70 }}>
                    {[1,2,3,4,5,6,7,8].map(w => {
                      const entry = progressData.find(d => d.week === w);
                      const val = entry?.[key];
                      if (!val) return (
                        <div key={w} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                          <div style={{ height: 44, width: "100%", background: "#0F172A", borderRadius: 4, opacity: 0.3 }} />
                          <div style={{ fontSize: 9, color: "#475569" }}>S{w}</div>
                        </div>
                      );
                      const allVals = data.map(d => isTime ? timeToSecs(d[key]) : parseFloat(d[key])).filter(Boolean);
                      const maxV = Math.max(...allVals), minV2 = Math.min(...allVals);
                      const thisV = isTime ? timeToSecs(val) : parseFloat(val);
                      const pct = (isTime || isAgility) ? 1 - ((thisV - minV2) / (maxV - minV2 || 1)) : (thisV - minV2) / (maxV - minV2 || 1);
                      const barH = Math.max(8, Math.round(44 * (0.3 + 0.7 * pct)));
                      const ok = isTime ? timeToSecs(val) <= timeToSecs(min) : isAgility ? parseFloat(val) <= parseFloat(min) : parseFloat(val) >= parseFloat(min);
                      return (
                        <div key={w} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                          <div style={{ fontSize: 9, color: ok ? "#10B981" : "#F87171", fontWeight: 700, marginBottom: 2 }}>{val}</div>
                          <div style={{ height: barH, width: "100%", background: ok ? color : "#EF4444", borderRadius: 4, opacity: 0.85 }} />
                          <div style={{ fontSize: 9, color: "#64748B" }}>S{w}</div>
                        </div>
                      );
                    })}
                  </div>
                }
              </div>
            );
          })}
          <div style={{ background: "#1E293B", borderRadius: 14, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#F1F5F9", marginBottom: 12 }}>📊 Adherencia al plan</div>
            {[1,2,3,4,5,6,7,8].map(w => {
              const done = DAYS_ORDER.filter(d => getDayStatus(w, d) === "done").length;
              const ph = getPhase(w);
              return (
                <div key={w} style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 12, color: "#94A3B8" }}>Semana {w}</span>
                    <span style={{ fontSize: 12, color: ph.color, fontWeight: 700 }}>{done}/5</span>
                  </div>
                  <div style={{ background: "#0F172A", borderRadius: 99, height: 5 }}>
                    <div style={{ width: `${Math.round((done / 5) * 100)}%`, height: 5, borderRadius: 99, background: ph.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </>}
      </div>

      {/* MODAL */}
      {selectedDay && sessionContent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 100 }}
          onClick={e => e.target === e.currentTarget && setSelectedDay(null)}>
          <div style={{ background: "#1E293B", width: "100%", maxWidth: 680, borderRadius: "20px 20px 0 0", padding: "20px 20px 44px", maxHeight: "92vh", overflowY: "auto" }}>
            <div style={{ width: 36, height: 4, background: "#334155", borderRadius: 99, margin: "0 auto 16px" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: "#0F172A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                {SESSIONS[selectedDay].icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#F8FAFC" }}>{selectedDay} — {sessionContent.title}</div>
                <div style={{ fontSize: 12, color: "#64748B" }}>Semana {currentWeek} · {phase.label}</div>
              </div>
            </div>

            {adapting && (
              <div style={{ background: "#0F172A", borderRadius: 10, padding: "10px 14px", marginBottom: 14, display: "flex", alignItems: "center", gap: 8, borderLeft: "3px solid #38BDF8" }}>
                <div style={{ width: 14, height: 14, border: "2px solid #38BDF8", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                <span style={{ fontSize: 12, color: "#64748B" }}>Analizando historial y adaptando la sesión...</span>
              </div>
            )}
            {!adapting && hasAdaptations && (
              <div style={{ background: "#0F2D1F", borderRadius: 10, padding: "10px 14px", marginBottom: 14, borderLeft: "3px solid #10B981" }}>
                <div style={{ fontSize: 12, color: "#34D399", fontWeight: 700, marginBottom: 2 }}>✦ Sesión adaptada a tu progreso</div>
                {adaptationData?.sessionNote && <div style={{ fontSize: 12, color: "#94A3B8" }}>{adaptationData.sessionNote}</div>}
                <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>
                  <span style={{ color: "#34D399" }}>↑ verde</span> = subido · <span style={{ color: "#FBBF24" }}>↓ amarillo</span> = ajustado
                </div>
              </div>
            )}
            {!adapting && adaptError && (
              <div style={{ background: "#1A0A00", borderRadius: 10, padding: "8px 14px", marginBottom: 14, borderLeft: "3px solid #F59E0B" }}>
                <div style={{ fontSize: 11, color: "#F59E0B" }}>No se pudo adaptar — mostrando plan base</div>
              </div>
            )}

            <div style={{ display: "flex", gap: 4, marginBottom: 18, background: "#0F172A", borderRadius: 12, padding: 4 }}>
              {[["session","📋 Sesión"],["register","✏️ Registrar"]].map(([t, label]) => (
                <button key={t} onClick={() => setModalTab(t)} style={{
                  flex: 1, padding: "8px", fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer",
                  borderRadius: 9, background: modalTab === t ? "#1E293B" : "transparent",
                  color: modalTab === t ? "#38BDF8" : "#64748B",
                }}>{label}</button>
              ))}
            </div>

            {modalTab === "session" && (
              <>
                {sessionContent.note && (
                  <div style={{ background: "#0F172A", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 12, color: "#94A3B8", borderLeft: "3px solid #38BDF8" }}>
                    {sessionContent.note}
                  </div>
                )}
                {selectedDay !== "Domingo" && selectedDay !== "Miércoles" && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>🔥 Calentamiento (10 min)</div>
                    <div style={{ background: "#0F172A", borderRadius: 12, overflow: "hidden" }}>
                      {WARMUP.map((ex, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", borderBottom: i < WARMUP.length - 1 ? "1px solid #1E293B" : "none" }}>
                          <div style={{ width: 22, height: 22, borderRadius: 6, background: "#1E293B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#64748B", fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                          <div style={{ flex: 1, fontSize: 13, color: "#CBD5E1" }}>{ex.name}</div>
                          <div style={{ fontSize: 12, color: "#64748B", whiteSpace: "nowrap" }}>{ex.reps}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: 1 }}>💪 Ejercicios</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>Toca ✏️ para anotar</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {sessionContent.exercises.map((ex, i) => (
                      <ExerciseCard key={i} ex={ex} index={i} exLog={form.exLogs?.[i] || ""} adaptation={adaptMap[i]}
                        onLogChange={updateExLog} autoSave={() => autoSaveForm(form)} />
                    ))}
                  </div>
                </div>
                <button onClick={() => setModalTab("register")} style={{ width: "100%", marginTop: 16, padding: "13px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#38BDF8,#0EA5E9)", color: "#FFFFFF", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>
                  Marcar sesión como completada →
                </button>
              </>
            )}

            {modalTab === "register" && (
              <>
                <div style={{ marginBottom: 18 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#94A3B8", marginBottom: 8 }}>¿Realizaste la sesión?</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {["yes", "no"].map(v => (
                      <button key={v} onClick={() => setForm({ ...form, done: v })} style={{
                        flex: 1, padding: "10px", borderRadius: 12, cursor: "pointer", fontWeight: 700, fontSize: 14,
                        border: `2px solid ${form.done === v ? (v === "yes" ? "#10B981" : "#EF4444") : "#334155"}`,
                        background: form.done === v ? (v === "yes" ? "#0F2D1F" : "#2D0F0F") : "#0F172A",
                        color: form.done === v ? (v === "yes" ? "#10B981" : "#EF4444") : "#64748B",
                      }}>{v === "yes" ? "✓ Sí" : "✗ No"}</button>
                    ))}
                  </div>
                </div>
                {selectedDay === "Viernes" && form.done === "yes" && (
                  <>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#F59E0B", marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 }}>🎯 Marcas del simulacro</div>
                    {[
                      { key: "flexiones", label: "Flexiones estándar", placeholder: "ej: 8", unit: "reps", min: MINS.flexiones },
                      { key: "abdominales", label: "Abdominales (2 min)", placeholder: "ej: 20", unit: "reps", min: MINS.abdominales },
                      { key: "carrera", label: "Carrera 2000m", placeholder: "ej: 13:10", unit: "min:seg", min: MINS.carrera, isTime: true },
                      { key: "agilidad", label: "Circuito agilidad", placeholder: "ej: 14.2", unit: "seg", min: MINS.agilidad, isAgility: true },
                    ].map(({ key, label, placeholder, unit, min, isTime, isAgility }) => (
                      <div key={key} style={{ marginBottom: 14 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                          <label style={{ fontSize: 13, color: "#CBD5E1", fontWeight: 600 }}>{label}</label>
                          <StatusBadge value={form[key]} min={min} isTime={isTime} isAgility={isAgility} />
                        </div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <input value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder}
                            style={{ flex: 1, background: "#0F172A", border: "1px solid #334155", borderRadius: 10, padding: "10px 12px", color: "#F1F5F9", fontSize: 15, fontWeight: 700, outline: "none" }} />
                          <span style={{ fontSize: 12, color: "#475569", minWidth: 46 }}>{unit}</span>
                        </div>
                        <div style={{ fontSize: 11, color: "#475569", marginTop: 3 }}>Mínimo: <span style={{ color: "#F87171" }}>{isTime ? min : `${min} ${unit}`}</span></div>
                      </div>
                    ))}
                  </>
                )}
                {(selectedDay === "Martes" || selectedDay === "Sábado") && form.done === "yes" && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#10B981", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>🏃 Carrera</div>
                    <input value={form.runNote || ""} onChange={e => setForm({ ...form, runNote: e.target.value })} placeholder="ej: 30 min suave / 13:20 en 2km"
                      style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 10, padding: "10px 12px", color: "#F1F5F9", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
                  </div>
                )}
                {(selectedDay === "Lunes" || selectedDay === "Jueves") && form.done === "yes" && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#38BDF8", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>💪 Flexiones</div>
                    <input value={form.bestSet || ""} onChange={e => setForm({ ...form, bestSet: e.target.value })} placeholder="ej: 5 reps completas"
                      style={{ flex: 1, width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 10, padding: "10px 12px", color: "#F1F5F9", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
                  </div>
                )}
                {form.done === "yes" && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#94A3B8", marginBottom: 8 }}>¿Cómo te has sentido?</div>
                    <div style={{ display: "flex", gap: 6 }}>
                      {["😓 Duro", "😐 Regular", "🙂 Bien", "🔥 Excelente"].map(s => (
                        <button key={s} onClick={() => setForm({ ...form, feeling: s })} style={{
                          flex: 1, padding: "8px 4px", borderRadius: 10, cursor: "pointer", fontSize: 11, fontWeight: 600,
                          border: `1.5px solid ${form.feeling === s ? "#38BDF8" : "#334155"}`,
                          background: form.feeling === s ? "#1E3A5F" : "#0F172A",
                          color: form.feeling === s ? "#38BDF8" : "#64748B",
                        }}>{s}</button>
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 13, color: "#94A3B8", fontWeight: 600, display: "block", marginBottom: 6 }}>Notas (opcional)</label>
                  <textarea value={form.notes || ""} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="¿Algo que destacar?" rows={2}
                    style={{ width: "100%", background: "#0F172A", border: "1px solid #334155", borderRadius: 10, padding: "10px 12px", color: "#F1F5F9", fontSize: 13, outline: "none", resize: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                </div>
                <button onClick={saveDay} disabled={!form.done} style={{
                  width: "100%", padding: "14px", borderRadius: 14, border: "none",
                  background: saved ? "#10B981" : !form.done ? "#1E293B" : "linear-gradient(135deg,#38BDF8,#0EA5E9)",
                  color: !form.done ? "#475569" : "#FFFFFF",
                  fontSize: 15, fontWeight: 800, cursor: form.done ? "pointer" : "not-allowed",
                }}>
                  {saved ? "✓ Guardado" : "Guardar sesión"}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
