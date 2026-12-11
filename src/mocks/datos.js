const ENTRENAMIENTOS = [
  {
    id: 'empuje',
    titulo: 'Empuje de fuerza',
    duracion: 50,
    categoria: 'fuerza',
    nivel: 'Intermedio',
    resumen: 'Pecho, hombro y tríceps con barra y mancuernas.',
    calorias: 340,
    ejercicios: [
      { id: 'empuje-1', nombre: 'Press de banca', series: 4, repeticiones: '8', descanso: 90, musculo: 'Pecho' },
      { id: 'empuje-2', nombre: 'Press militar', series: 3, repeticiones: '10', descanso: 75, musculo: 'Hombro' },
      { id: 'empuje-3', nombre: 'Fondos en paralelas', series: 3, repeticiones: '12', descanso: 60, musculo: 'Tríceps' },
      { id: 'empuje-4', nombre: 'Aperturas con mancuernas', series: 3, repeticiones: '12', descanso: 60, musculo: 'Pecho' },
    ],
  },
  {
    id: 'tiron',
    titulo: 'Tirón de espalda',
    duracion: 45,
    categoria: 'fuerza',
    nivel: 'Intermedio',
    resumen: 'Espalda y bíceps para equilibrar el empuje.',
    calorias: 310,
    ejercicios: [
      { id: 'tiron-1', nombre: 'Dominadas', series: 4, repeticiones: '6', descanso: 90, musculo: 'Espalda' },
      { id: 'tiron-2', nombre: 'Remo con barra', series: 4, repeticiones: '8', descanso: 90, musculo: 'Espalda' },
      { id: 'tiron-3', nombre: 'Face pull', series: 3, repeticiones: '15', descanso: 60, musculo: 'Hombro' },
      { id: 'tiron-4', nombre: 'Curl de bíceps', series: 3, repeticiones: '12', descanso: 60, musculo: 'Bíceps' },
    ],
  },
  {
    id: 'pierna',
    titulo: 'Pierna completa',
    duracion: 55,
    categoria: 'fuerza',
    nivel: 'Avanzado',
    resumen: 'Sentadilla, isquios y gemelos en una sola sesión.',
    calorias: 420,
    ejercicios: [
      { id: 'pierna-1', nombre: 'Sentadilla trasera', series: 4, repeticiones: '8', descanso: 120, musculo: 'Pierna' },
      { id: 'pierna-2', nombre: 'Peso muerto rumano', series: 3, repeticiones: '10', descanso: 90, musculo: 'Isquios' },
      { id: 'pierna-3', nombre: 'Prensa', series: 3, repeticiones: '12', descanso: 75, musculo: 'Pierna' },
      { id: 'pierna-4', nombre: 'Elevación de talones', series: 4, repeticiones: '15', descanso: 45, musculo: 'Gemelos' },
    ],
  },
  {
    id: 'intervalos',
    titulo: 'Carrera por intervalos',
    duracion: 30,
    categoria: 'cardio',
    nivel: 'Intermedio',
    resumen: 'Trote, sprints y vuelta a la calma.',
    calorias: 280,
    ejercicios: [
      { id: 'intervalos-1', nombre: 'Trote de entrada', series: 1, repeticiones: '5 min', descanso: 0, musculo: 'Cardio' },
      { id: 'intervalos-2', nombre: 'Sprint', series: 8, repeticiones: '30 seg', descanso: 60, musculo: 'Cardio' },
      { id: 'intervalos-3', nombre: 'Caminata final', series: 1, repeticiones: '5 min', descanso: 0, musculo: 'Cardio' },
    ],
  },
  {
    id: 'movilidad',
    titulo: 'Movilidad de cadera',
    duracion: 20,
    categoria: 'movilidad',
    nivel: 'Inicial',
    resumen: 'Cadera y glúteo para moverte mejor en la sentadilla.',
    calorias: 90,
    ejercicios: [
      { id: 'movilidad-1', nombre: 'Apertura 90/90', series: 3, repeticiones: '8 por lado', descanso: 30, musculo: 'Cadera' },
      { id: 'movilidad-2', nombre: 'Puente de glúteo', series: 3, repeticiones: '12', descanso: 30, musculo: 'Glúteo' },
      { id: 'movilidad-3', nombre: 'Sentadilla profunda asistida', series: 2, repeticiones: '45 seg', descanso: 20, musculo: 'Cadera' },
    ],
  },
  {
    id: 'hiit',
    titulo: 'HIIT metabólico',
    duracion: 25,
    categoria: 'hiit',
    nivel: 'Avanzado',
    resumen: 'Bloques cortos de cuerpo completo.',
    calorias: 300,
    ejercicios: [
      { id: 'hiit-1', nombre: 'Burpees', series: 4, repeticiones: '12', descanso: 30, musculo: 'Cuerpo completo' },
      { id: 'hiit-2', nombre: 'Escaladores', series: 4, repeticiones: '20', descanso: 30, musculo: 'Core' },
      { id: 'hiit-3', nombre: 'Sentadilla con salto', series: 4, repeticiones: '15', descanso: 30, musculo: 'Pierna' },
      { id: 'hiit-4', nombre: 'Plancha', series: 4, repeticiones: '40 seg', descanso: 20, musculo: 'Core' },
    ],
  },
  {
    id: 'core',
    titulo: 'Core y estabilidad',
    duracion: 20,
    categoria: 'fuerza',
    nivel: 'Inicial',
    resumen: 'Abdomen y control para sostener las series pesadas.',
    calorias: 140,
    ejercicios: [
      { id: 'core-1', nombre: 'Dead bug', series: 3, repeticiones: '10', descanso: 30, musculo: 'Core' },
      { id: 'core-2', nombre: 'Plancha lateral', series: 3, repeticiones: '30 seg', descanso: 20, musculo: 'Oblicuos' },
      { id: 'core-3', nombre: 'Pallof press', series: 3, repeticiones: '12', descanso: 30, musculo: 'Core' },
    ],
  },
  {
    id: 'inestable',
    titulo: 'Circuito inestable',
    duracion: 15,
    categoria: 'hiit',
    nivel: 'Intermedio',
    resumen: 'Incluye un fallo simulado del detalle para probar el aviso de error.',
    calorias: 180,
    ejercicios: [
      { id: 'inestable-1', nombre: 'Escaladores en el suelo', series: 4, repeticiones: '20', descanso: 20, musculo: 'Core' },
      { id: 'inestable-2', nombre: 'Saltos de tijera', series: 4, repeticiones: '30', descanso: 20, musculo: 'Cardio' },
      { id: 'inestable-3', nombre: 'Sentadilla con salto', series: 4, repeticiones: '12', descanso: 30, musculo: 'Pierna' },
    ],
  },
];

let falloInestable = true;

export function reiniciarDatos() {
  falloInestable = true;
}

export function leerFalloInestable() {
  return falloInestable;
}

export function fijarFalloInestable(activo) {
  falloInestable = Boolean(activo);
  return falloInestable;
}

export function listarEntrenamientos() {
  return ENTRENAMIENTOS.map(({ id, titulo, duracion, categoria, nivel, resumen }) => ({
    id,
    titulo,
    duracion,
    categoria,
    nivel,
    resumen,
  }));
}

export function detalleDe(id) {
  const item = ENTRENAMIENTOS.find((entrenamiento) => entrenamiento.id === id);
  if (!item) return null;
  return {
    id: item.id,
    calorias: item.calorias,
    ejercicios: item.ejercicios.map((ejercicio) => ({ ...ejercicio })),
  };
}
