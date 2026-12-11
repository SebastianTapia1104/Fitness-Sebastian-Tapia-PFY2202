import { delay, graphql, http, HttpResponse } from 'msw';
import { urlEntrenamientos, urlFalloDetalle } from '../api/base';
import { detalleDe, fijarFalloInestable, leerFalloInestable, listarEntrenamientos } from './datos';

export function esperar(ms) {
  if (process.env.NODE_ENV === 'test') return Promise.resolve();
  return delay(ms);
}

export const handlers = [
  http.get(urlEntrenamientos(), async () => {
    await esperar(380);
    return HttpResponse.json(listarEntrenamientos());
  }),

  http.post(urlFalloDetalle(), async ({ request }) => {
    await esperar(180);
    let body;
    try {
      body = await request.json();
    } catch {
      return HttpResponse.json(
        { message: 'El cuerpo de la petición no es JSON.' },
        { status: 400 },
      );
    }
    if (!body || typeof body.activo !== 'boolean') {
      return HttpResponse.json(
        { message: 'Indica si el fallo simulado queda activo.' },
        { status: 400 },
      );
    }
    return HttpResponse.json({ activo: fijarFalloInestable(body.activo) });
  }),

  graphql.query('DetalleEntrenamiento', async ({ variables }) => {
    await esperar(480);
    const id = variables.id;

    if (!id) {
      return HttpResponse.json({
        errors: [{ message: 'Debes indicar un entrenamiento.' }],
      });
    }

    if (id === 'inestable' && leerFalloInestable()) {
      return HttpResponse.json({
        errors: [{ message: 'No pudimos cargar el detalle de Circuito inestable. El servicio respondió con un error simulado.' }],
      });
    }

    const detalle = detalleDe(id);
    if (!detalle) {
      return HttpResponse.json({
        errors: [{ message: `No existe el entrenamiento "${id}".` }],
      });
    }

    return HttpResponse.json({
      data: {
        entrenamiento: {
          __typename: 'EntrenamientoDetalle',
          id: detalle.id,
          calorias: detalle.calorias,
          ejercicios: detalle.ejercicios.map((ejercicio) => ({
            __typename: 'Ejercicio',
            ...ejercicio,
          })),
        },
      },
    });
  }),
];
