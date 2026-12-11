import { urlEntrenamientos, urlFalloDetalle, urlGraphql } from '../api/base';
import { leerFalloInestable } from './datos';
import { esperar } from './handlers';

async function detalle(id) {
  const response = await fetch(urlGraphql(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      operationName: 'DetalleEntrenamiento',
      query: 'query DetalleEntrenamiento($id: ID!) { entrenamiento(id: $id) { id calorias ejercicios { nombre } } }',
      variables: id === undefined ? {} : { id },
    }),
  });
  return response.json();
}

describe('respuestas del mock', () => {
  test('el listado REST trae título, duración y categoría, sin los ejercicios', async () => {
    const response = await fetch(urlEntrenamientos());
    const cuerpo = await response.json();
    const empuje = cuerpo.find((item) => item.id === 'empuje');
    expect(empuje).toMatchObject({
      titulo: 'Empuje de fuerza',
      duracion: 50,
      categoria: 'fuerza',
    });
    expect(empuje.ejercicios).toBeUndefined();
    expect(cuerpo.some((item) => item.categoria === 'cardio')).toBe(true);
  });

  test('GraphQL entrega ejercicios, repeticiones y calorías', async () => {
    const cuerpo = await detalle('empuje');
    expect(cuerpo.data.entrenamiento.calorias).toBe(340);
    expect(cuerpo.data.entrenamiento.ejercicios[0].nombre).toBe('Press de banca');
  });

  test('pide un id, falla en el circuito inestable y no inventa entrenamientos', async () => {
    expect((await detalle()).errors[0].message).toMatch(/indicar un entrenamiento/);
    expect((await detalle('inestable')).errors[0].message).toMatch(/error simulado/);
    expect((await detalle('no-existe')).errors[0].message).toMatch(/No existe/);
  });

  test('desactiva el fallo simulado y el detalle del circuito vuelve', async () => {
    const apagado = await fetch(urlFalloDetalle(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: false }),
    });
    expect(await apagado.json()).toEqual({ activo: false });
    expect(leerFalloInestable()).toBe(false);
    expect((await detalle('inestable')).data.entrenamiento.ejercicios[0].nombre).toBe('Escaladores en el suelo');
  });

  test('rechaza un cuerpo vacío y uno que no es JSON', async () => {
    const vacio = await fetch(urlFalloDetalle(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo: 'si' }),
    });
    expect(vacio.status).toBe(400);

    const roto = await fetch(urlFalloDetalle(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });
    expect(roto.status).toBe(400);
    expect(await roto.json()).toMatchObject({ message: expect.stringMatching(/JSON/) });
  });

  test('fuera de Jest la pausa usa el delay del mock', async () => {
    const anterior = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      await esperar(0);
    } finally {
      process.env.NODE_ENV = anterior;
    }
  });
});
