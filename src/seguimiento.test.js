import {
  CLAVE_SEGUIMIENTO,
  agregarAlPlan,
  crearRegistro,
  estadoVacio,
  guardarEstado,
  leerEstado,
  quitarDelPlan,
  quitarRegistro,
  registrarSesion,
} from './seguimiento';

const registro = {
  id: 'empuje-1',
  entrenamientoId: 'empuje',
  titulo: 'Empuje de fuerza',
  categoria: 'fuerza',
  duracion: 50,
  calorias: 340,
  hechos: 2,
  total: 4,
  fecha: '2024-01-02T03:04:05.000Z',
};

describe('plan y registros guardados en el navegador', () => {
  beforeEach(() => localStorage.clear());

  test('empieza vacío cuando no hay nada guardado', () => {
    expect(leerEstado()).toEqual(estadoVacio());
  });

  test('ignora JSON corrupto, un objeto incompleto y filas que no sirven', () => {
    localStorage.setItem(CLAVE_SEGUIMIENTO, '{');
    expect(leerEstado()).toEqual(estadoVacio());

    localStorage.setItem(CLAVE_SEGUIMIENTO, 'null');
    expect(leerEstado()).toEqual(estadoVacio());

    localStorage.setItem(CLAVE_SEGUIMIENTO, JSON.stringify({ plan: 'empuje' }));
    expect(leerEstado()).toEqual(estadoVacio());

    localStorage.setItem(CLAVE_SEGUIMIENTO, JSON.stringify({
      plan: [1, '', 'empuje'],
      registros: [{ id: 'malo' }, registro],
    }));
    expect(leerEstado()).toEqual({ plan: ['empuje'], registros: [registro] });
  });

  test('no duplica una rutina del plan y permite quitarla', () => {
    const conUna = agregarAlPlan(estadoVacio(), 'empuje');
    expect(agregarAlPlan(conUna, 'empuje')).toBe(conUna);
    expect(quitarDelPlan(conUna, 'otra').plan).toEqual(['empuje']);
    expect(quitarDelPlan(conUna, 'empuje').plan).toEqual([]);
  });

  test('crea una sesión, la agrega y la quita', () => {
    const ahora = new Date('2024-01-02T03:04:05.000Z');
    const creada = crearRegistro({
      entrenamientoId: 'empuje',
      titulo: 'Empuje de fuerza',
      categoria: 'fuerza',
      duracion: 50,
      calorias: 340,
      hechos: 1,
      total: 4,
      ahora,
    });
    expect(creada.id).toBe(`empuje-${ahora.getTime()}`);
    expect(creada.fecha).toBe(ahora.toISOString());

    const reciente = crearRegistro({
      entrenamientoId: 'core',
      titulo: 'Core',
      categoria: 'fuerza',
      duracion: 20,
      calorias: 140,
      hechos: 1,
      total: 3,
    });
    expect(Number.isNaN(Date.parse(reciente.fecha))).toBe(false);

    const estado = registrarSesion(estadoVacio(), creada);
    expect(quitarRegistro(estado, creada.id).registros).toEqual([]);
    expect(quitarRegistro(estado, 'no-esta').registros).toHaveLength(1);
  });

  test('vuelve a leer lo que guardó', () => {
    guardarEstado({ plan: ['core'], registros: [] });
    expect(leerEstado().plan).toEqual(['core']);
  });
});
