import { http, HttpResponse } from 'msw';
import { urlGraphql } from '../api/base';
import { server } from '../mocks/server';
import { fetchGraphqlValidado } from './cliente';

const consulta = {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    operationName: 'DetalleEntrenamiento',
    query: 'query DetalleEntrenamiento($id: ID!) { entrenamiento(id: $id) { id calorias } }',
    variables: { id: 'empuje' },
  }),
};

function responder(handler) {
  server.use(http.post(urlGraphql(), handler));
}

describe('validación de la respuesta GraphQL', () => {
  test('deja pasar un detalle con ejercicios', async () => {
    const response = await fetchGraphqlValidado(urlGraphql(), consulta);
    const cuerpo = await response.json();
    expect(cuerpo.data.entrenamiento.id).toBe('empuje');
    expect(cuerpo.data.entrenamiento.calorias).toBe(340);
  });

  test('deja pasar un error de GraphQL para que la pantalla lo muestre', async () => {
    responder(() => HttpResponse.json({ errors: [{ message: 'falló el detalle' }] }));
    const response = await fetchGraphqlValidado(urlGraphql(), consulta);
    const cuerpo = await response.json();
    expect(cuerpo.errors[0].message).toBe('falló el detalle');
  });

  test('también acepta el tipo de contenido propio de GraphQL', async () => {
    responder(() => new HttpResponse(JSON.stringify({
      data: {
        entrenamiento: {
          id: 'core',
          calorias: 140,
          ejercicios: [{
            id: 'core-1', nombre: 'Dead bug', series: 3, repeticiones: '10', descanso: 30, musculo: 'Core',
          }],
        },
      },
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/graphql-response+json' },
    }));
    const response = await fetchGraphqlValidado(urlGraphql(), consulta);
    const cuerpo = await response.json();
    expect(cuerpo.data.entrenamiento.id).toBe('core');
  });

  test('convierte una respuesta que no es JSON en un error de GraphQL', async () => {
    responder(() => new HttpResponse('no-json', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    }));
    const cuerpo = await (await fetchGraphqlValidado(urlGraphql(), consulta)).json();
    expect(cuerpo.errors[0].message).toMatch(/no es JSON/);
  });

  test('convierte JSON ilegible o un detalle incompleto en un error', async () => {
    responder(() => new HttpResponse('{', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
    const ilegible = await (await fetchGraphqlValidado(urlGraphql(), consulta)).json();
    expect(ilegible.errors[0].message).toMatch(/no contiene JSON válido/);

    responder(() => HttpResponse.json({ data: { entrenamiento: { id: 'x' } } }));
    const incompleto = await (await fetchGraphqlValidado(urlGraphql(), consulta)).json();
    expect(incompleto.errors[0].message).toMatch(/formato esperado/);
  });
});
