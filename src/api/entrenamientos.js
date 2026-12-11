import { urlEntrenamientos, urlFalloDetalle } from './base';
import { esEstadoFallo, esListadoEntrenamientos } from './validacion';

function errorCon(nombre, mensaje, status) {
  const error = new Error(mensaje);
  error.name = nombre;
  error.status = status;
  return error;
}

export function mensajePorEstado(status) {
  if (status === 404) return 'No encontramos los entrenamientos.';
  if (status === 500) return 'El servicio tuvo un problema al responder.';
  if (status === 400) return 'La consulta no es válida.';
  return `El servicio respondió con un error (${status}).`;
}

async function leerCuerpo(response) {
  const tipo = response.headers.get('content-type') || '';
  if (!tipo.includes('application/json')) {
    return { esJson: false, body: null };
  }
  try {
    return { esJson: true, body: await response.json() };
  } catch {
    return { esJson: true, corrupto: true, body: null };
  }
}

export async function getEntrenamientos() {
  let response;
  try {
    response = await fetch(urlEntrenamientos(), {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
  } catch {
    throw errorCon('NetworkError', 'No hay conexión con el listado de entrenamientos.', 0);
  }

  const leido = await leerCuerpo(response);
  if (leido.corrupto) {
    throw errorCon('FormatError', 'El listado no contiene JSON válido.', 422);
  }
  if (!response.ok) {
    const mensaje = (leido.body && leido.body.message) || mensajePorEstado(response.status);
    throw errorCon('HttpError', mensaje, response.status);
  }
  if (!leido.esJson) {
    throw errorCon('FormatError', 'El listado de entrenamientos no es JSON.', 422);
  }
  if (!esListadoEntrenamientos(leido.body)) {
    throw errorCon('FormatError', 'El listado no tiene el formato esperado.', 422);
  }
  return leido.body;
}

export async function fijarFalloDetalle(activo) {
  let response;
  try {
    response = await fetch(urlFalloDetalle(), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ activo }),
      cache: 'no-store',
    });
  } catch {
    throw errorCon('NetworkError', 'No hay conexión para cambiar el fallo simulado.', 0);
  }

  const leido = await leerCuerpo(response);
  if (leido.corrupto) {
    throw errorCon('FormatError', 'La respuesta del fallo simulado no contiene JSON válido.', 422);
  }
  if (!response.ok) {
    const mensaje = (leido.body && leido.body.message) || 'No pudimos cambiar el fallo simulado.';
    throw errorCon('HttpError', mensaje, response.status);
  }
  if (!leido.esJson || !esEstadoFallo(leido.body)) {
    throw errorCon('FormatError', 'La respuesta del fallo simulado no tiene el formato esperado.', 422);
  }
  return leido.body;
}
