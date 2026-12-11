import { graphql, http, HttpResponse } from 'msw';
import { urlEntrenamientos, urlFalloDetalle } from './base';
import { fijarFalloDetalle, getEntrenamientos, mensajePorEstado } from './entrenamientos';
import { server } from '../mocks/server';

// MSW responde el listado REST y el cambio del fallo simulado.
// Cada prueba reemplaza una respuesta para recorrer un error distinto.

function lista(handler) {
  server.use(http.get(urlEntrenamientos(), handler));
}

function fallo(handler) {
  server.use(http.post(urlFalloDetalle(), handler));
}

describe('cliente del listado REST', () => {
  test('describe los estados HTTP que muestra la pantalla', () => {
    expect(mensajePorEstado(404)).toMatch(/No encontramos/);
    expect(mensajePorEstado(500)).toMatch(/problema/);
    expect(mensajePorEstado(400)).toMatch(/no es válida/);
    expect(mensajePorEstado(418)).toMatch(/418/);
  });

  test('devuelve los entrenamientos cuando el JSON tiene el formato esperado', async () => {
    const data = await getEntrenamientos();
    expect(data.map((item) => item.id)).toContain('empuje');
    expect(data[0].ejercicios).toBeUndefined();
  });

  test('traduce un error HTTP con mensaje y otro sin cuerpo', async () => {
    lista(() => HttpResponse.json({ message: 'El catálogo está caído.' }, { status: 500 }));
    await expect(getEntrenamientos()).rejects.toMatchObject({
      name: 'HttpError',
      message: 'El catálogo está caído.',
      status: 500,
    });

    lista(() => new HttpResponse(null, { status: 404 }));
    await expect(getEntrenamientos()).rejects.toMatchObject({
      name: 'HttpError',
      message: 'No encontramos los entrenamientos.',
    });

    lista(() => new HttpResponse(null, { status: 418 }));
    await expect(getEntrenamientos()).rejects.toMatchObject({ status: 418 });
  });

  test('rechaza JSON inválido, texto plano y un formato inesperado', async () => {
    lista(() => new HttpResponse('{', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
    await expect(getEntrenamientos()).rejects.toMatchObject({
      name: 'FormatError',
      message: 'El listado no contiene JSON válido.',
    });

    lista(() => new HttpResponse('hola', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    }));
    await expect(getEntrenamientos()).rejects.toMatchObject({
      message: 'El listado de entrenamientos no es JSON.',
    });

    lista(() => HttpResponse.json([{ id: 'incompleto' }]));
    await expect(getEntrenamientos()).rejects.toMatchObject({
      message: 'El listado no tiene el formato esperado.',
    });
  });

  test('avisa cuando no hay conexión', async () => {
    lista(() => HttpResponse.error());
    await expect(getEntrenamientos()).rejects.toMatchObject({ name: 'NetworkError' });
  });
});

describe('cambio del fallo simulado', () => {
  test('guarda el estado que responde el servicio', async () => {
    await expect(fijarFalloDetalle(false)).resolves.toEqual({ activo: false });
  });

  test('informa el mensaje del servicio o uno genérico', async () => {
    fallo(() => HttpResponse.json({ message: 'No se pudo' }, { status: 400 }));
    await expect(fijarFalloDetalle(true)).rejects.toMatchObject({
      name: 'HttpError',
      message: 'No se pudo',
    });

    fallo(() => new HttpResponse(null, { status: 500 }));
    await expect(fijarFalloDetalle(true)).rejects.toMatchObject({
      message: 'No pudimos cambiar el fallo simulado.',
    });
  });

  test('rechaza una respuesta que no es el estado del fallo', async () => {
    fallo(() => new HttpResponse('{', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
    await expect(fijarFalloDetalle(false)).rejects.toMatchObject({
      message: 'La respuesta del fallo simulado no contiene JSON válido.',
    });

    fallo(() => new HttpResponse('ok', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    }));
    await expect(fijarFalloDetalle(false)).rejects.toMatchObject({
      message: 'La respuesta del fallo simulado no tiene el formato esperado.',
    });

    fallo(() => HttpResponse.json({ activo: 'quizás' }));
    await expect(fijarFalloDetalle(false)).rejects.toMatchObject({ name: 'FormatError' });
  });

  test('avisa cuando no hay conexión', async () => {
    fallo(() => HttpResponse.error());
    await expect(fijarFalloDetalle(true)).rejects.toMatchObject({ name: 'NetworkError' });
  });
});

describe('el mock de GraphQL no se confunde con el REST', () => {
  test('sigue disponible para el cliente de Apollo', async () => {
    const response = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        operationName: 'DetalleEntrenamiento',
        query: 'query DetalleEntrenamiento($id: ID!) { entrenamiento(id: $id) { id } }',
        variables: { id: 'core' },
      }),
    });
    const cuerpo = await response.json();
    expect(cuerpo.data.entrenamiento.id).toBe('core');
    expect(graphql).toBeDefined();
  });
});
