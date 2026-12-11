import {
  esEjercicio,
  esEntrenamientoResumen,
  esEstadoFallo,
  esListadoEntrenamientos,
  esRespuestaDetalle,
} from './validacion';

const resumen = {
  id: 'empuje',
  titulo: 'Empuje de fuerza',
  duracion: 50,
  categoria: 'fuerza',
  nivel: 'Intermedio',
  resumen: 'Pecho y hombro.',
};

const ejercicio = {
  id: 'empuje-1',
  nombre: 'Press de banca',
  series: 4,
  repeticiones: '8',
  descanso: 90,
  musculo: 'Pecho',
};

describe('validación de las respuestas', () => {
  test('acepta el listado REST y rechaza un cuerpo que no es una lista válida', () => {
    expect(esEntrenamientoResumen(resumen)).toBe(true);
    expect(esListadoEntrenamientos([resumen])).toBe(true);
    expect(esListadoEntrenamientos({})).toBe(false);
    expect(esListadoEntrenamientos([{ id: 'x' }])).toBe(false);
    expect(esEntrenamientoResumen(null)).toBe(false);
  });

  test('acepta el detalle GraphQL y rechaza un ejercicio o un cuerpo incompleto', () => {
    const cuerpo = {
      data: {
        entrenamiento: { id: 'empuje', calorias: 0, ejercicios: [ejercicio] },
      },
    };
    expect(esEjercicio(ejercicio)).toBe(true);
    expect(esRespuestaDetalle(cuerpo)).toBe(true);
    expect(esRespuestaDetalle(null)).toBe(false);
    expect(esRespuestaDetalle({ data: { entrenamiento: { id: 'empuje', calorias: -1, ejercicios: [] } } })).toBe(false);
    expect(esRespuestaDetalle({
      data: { entrenamiento: { id: 'empuje', calorias: 10, ejercicios: [{ id: 'mal' }] } },
    })).toBe(false);
    expect(esEjercicio(null)).toBe(false);
  });

  test('el estado del fallo simulado solo acepta un booleano', () => {
    expect(esEstadoFallo({ activo: false })).toBe(true);
    expect(esEstadoFallo({ activo: 'no' })).toBe(false);
    expect(esEstadoFallo(null)).toBe(false);
  });
});
