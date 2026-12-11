import {
  etiquetaCategoria,
  filtrarEntrenamientos,
  inicioDeSemana,
  resumenSemana,
  textoDescanso,
  textoDuracion,
  textoFecha,
  textoRepeticiones,
  textoSeries,
  tituloDeRuta,
  tituloErrorListado,
} from './formato';

const lista = [
  { id: '1', titulo: 'Empuje', resumen: 'Pecho', nivel: 'Inicial', categoria: 'fuerza' },
  { id: '2', titulo: 'Trote', resumen: 'Aire libre', nivel: 'Inicial', categoria: 'cardio' },
];

describe('textos de la interfaz', () => {
  test('nombra categorías, duración, series, repeticiones y descanso', () => {
    expect(etiquetaCategoria('fuerza')).toBe('Fuerza');
    expect(etiquetaCategoria('otra')).toBe('otra');
    expect(textoDuracion(50)).toBe('50 min');
    expect(textoSeries(1)).toBe('1 serie');
    expect(textoSeries(4)).toBe('4 series');
    expect(textoRepeticiones('8')).toBe('8 reps');
    expect(textoRepeticiones('5 min')).toBe('5 min');
    expect(textoDescanso(0)).toBe('Sin descanso');
    expect(textoDescanso(90)).toBe('90 s de descanso');
  });

  test('formatea una fecha válida y deja intacto un texto que no es fecha', () => {
    expect(textoFecha('no-es-fecha')).toBe('no-es-fecha');
    expect(textoFecha('2024-05-02T15:04:00.000Z')).not.toBe('2024-05-02T15:04:00.000Z');
  });

  test('arma el título de la pestaña según la ruta', () => {
    expect(tituloDeRuta('/entrenamientos/empuje')).toMatch(/Entrenamiento/);
    expect(tituloDeRuta('/plan')).toMatch(/Mi plan/);
    expect(tituloDeRuta('/historial')).toMatch(/Registros/);
    expect(tituloDeRuta('/')).toBe('Ejercítate');
    expect(tituloDeRuta('/otra')).toMatch(/no encontrada/);
  });

  test('explica el tipo de fallo del listado', () => {
    expect(tituloErrorListado({ name: 'FormatError' })).toMatch(/formato/);
    expect(tituloErrorListado({ name: 'NetworkError' })).toMatch(/conectar/);
    expect(tituloErrorListado({ name: 'HttpError' })).toMatch(/cargar/);
    expect(tituloErrorListado(null)).toMatch(/cargar/);
  });
});

describe('filtros y resumen semanal', () => {
  test('filtra por texto y por categoría sin distinguir mayúsculas', () => {
    expect(filtrarEntrenamientos(lista, { texto: '   ', categoria: 'todas' })).toHaveLength(2);
    expect(filtrarEntrenamientos(lista, { texto: 'PECHO', categoria: 'todas' }).map((item) => item.id)).toEqual(['1']);
    expect(filtrarEntrenamientos(lista, { texto: '', categoria: 'cardio' }).map((item) => item.id)).toEqual(['2']);
    expect(filtrarEntrenamientos(lista, { texto: 'pecho', categoria: 'cardio' })).toEqual([]);
    expect(filtrarEntrenamientos(lista, { texto: 'zzzz', categoria: 'todas' })).toEqual([]);
  });

  test('la semana empieza el lunes y solo suma sesiones de esos días', () => {
    const domingo = new Date(2024, 0, 7, 18, 0, 0);
    const lunes = new Date(2024, 0, 1, 9, 0, 0);
    expect(domingo.getDay()).toBe(0);
    expect(lunes.getDay()).toBe(1);
    expect(inicioDeSemana(domingo).getDate()).toBe(1);
    expect(inicioDeSemana(lunes).getDate()).toBe(1);

    const ahora = new Date(2024, 0, 3, 12, 0, 0);
    expect(resumenSemana([
      { fecha: new Date(2024, 0, 3, 8).toISOString(), duracion: 30, calorias: 100 },
      { fecha: new Date(2023, 11, 1).toISOString(), duracion: 99, calorias: 99 },
      { fecha: 'todavia-no', duracion: 5, calorias: 5 },
    ], ahora)).toEqual({ sesiones: 1, minutos: 30, calorias: 100 });
    expect(resumenSemana([], ahora)).toEqual({ sesiones: 0, minutos: 0, calorias: 0 });
  });
});
