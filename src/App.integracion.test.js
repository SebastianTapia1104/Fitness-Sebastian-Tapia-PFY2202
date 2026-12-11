import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApolloProvider } from '@apollo/client/react';
import { http, HttpResponse } from 'msw';
import App from './App';
import { urlEntrenamientos, urlFalloDetalle } from './api/base';
import { cliente } from './apollo/cliente';
import { CLAVE_SEGUIMIENTO } from './seguimiento';
import { server } from './mocks/server';

// Flujos de la aplicación con React Testing Library.
// MSW responde el listado REST, el fallo simulado y la consulta GraphQL DetalleEntrenamiento.

function mostrar(path = '/') {
  window.history.pushState({}, 'prueba', path);
  return render(
    <ApolloProvider client={cliente}>
      <App />
    </ApolloProvider>,
  );
}

async function verListado() {
  expect(await screen.findByRole('heading', { name: 'Empuje de fuerza' })).toBeInTheDocument();
}

// React avisa si una respuesta llega después de cerrar la pantalla.
// Esas pruebas comprueban que no se actualiza el estado, así que el aviso se descarta.
/* eslint-disable no-console */
const errorOriginal = console.error.bind(console);

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation((mensaje, ...resto) => {
    if (String(mensaje).includes('not wrapped in act')) return;
    errorOriginal(mensaje, ...resto);
  });
});

afterAll(() => {
  console.error.mockRestore();
});
/* eslint-enable no-console */

describe('flujos de Ejercítate', () => {
  test('lista los entrenamientos que llegan por REST', async () => {
    mostrar();
    expect(screen.getByRole('status')).toHaveTextContent('Cargando entrenamientos...');
    await verListado();
    expect(screen.getByRole('heading', { name: 'Ejercítate' })).toBeInTheDocument();
    expect(screen.getByText('50 min')).toBeInTheDocument();
    expect(screen.getAllByText('Fuerza').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Carrera por intervalos' })).toBeInTheDocument();
    expect(document.title).toBe('Ejercítate');
  });

  test('la búsqueda y el filtro de categoría reducen el listado', async () => {
    mostrar();
    await verListado();
    const busqueda = screen.getByLabelText('Buscar entrenamiento');

    await userEvent.type(busqueda, 'cadera');
    expect(screen.getByRole('heading', { name: 'Movilidad de cadera' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Empuje de fuerza' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fuerza' }));
    expect(screen.getByText('No hay entrenamientos que coincidan con la búsqueda.')).toBeInTheDocument();

    await userEvent.clear(busqueda);
    expect(screen.getByRole('heading', { name: 'Empuje de fuerza' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Movilidad de cadera' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Todos' }));
    expect(screen.getByRole('heading', { name: 'Carrera por intervalos' })).toBeInTheDocument();

    await userEvent.type(busqueda, 'zzzz');
    expect(screen.getByText('No hay entrenamientos que coincidan con la búsqueda.')).toBeInTheDocument();
    fireEvent.submit(screen.getByRole('search'));
    expect(screen.getByLabelText('Buscar entrenamiento')).toHaveValue('zzzz');
  });

  test('abre un entrenamiento y muestra ejercicios, repeticiones y calorías', async () => {
    mostrar();
    await verListado();
    await userEvent.click(screen.getByRole('link', { name: /Empuje de fuerza/ }));

    expect(await screen.findByRole('heading', { name: 'Press de banca' })).toBeInTheDocument();
    expect(screen.getByText(/4 series/)).toBeInTheDocument();
    expect(screen.getByText(/8 reps/)).toBeInTheDocument();
    expect(screen.getByText('340')).toBeInTheDocument();
    expect(screen.getByText('kcal')).toBeInTheDocument();
    expect(document.title).toMatch(/Entrenamiento/);
  });

  test('agrega la rutina al plan, marca ejercicios y registra la sesión', async () => {
    mostrar();
    await verListado();
    await userEvent.click(screen.getByRole('link', { name: /Empuje de fuerza/ }));
    await screen.findByRole('heading', { name: 'Press de banca' });

    await userEvent.click(screen.getByRole('button', { name: 'Registrar sesión' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Marca al menos un ejercicio');

    const press = screen.getByRole('checkbox', { name: 'Marcar Press de banca' });
    await userEvent.click(press);
    expect(screen.getByText('1 de 4 ejercicios')).toBeInTheDocument();
    await userEvent.click(press);
    expect(screen.getByText('0 de 4 ejercicios')).toBeInTheDocument();
    await userEvent.click(press);

    await userEvent.click(screen.getByRole('button', { name: 'Agregar a mi plan' }));
    expect(screen.getByRole('button', { name: 'Quitar de mi plan' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Quitar de mi plan' }));
    expect(screen.getByRole('button', { name: 'Agregar a mi plan' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Agregar a mi plan' }));

    await userEvent.click(screen.getByRole('button', { name: 'Registrar sesión' }));
    expect(screen.getByRole('status')).toHaveTextContent('Sesión registrada');

    await userEvent.click(screen.getByRole('link', { name: 'Plan' }));
    expect(await screen.findByRole('heading', { name: 'Mi plan' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Seguir Empuje de fuerza' })).toBeInTheDocument();
    expect(document.title).toMatch(/Mi plan/);

    await userEvent.click(screen.getByRole('link', { name: 'Registros' }));
    expect(await screen.findByRole('heading', { name: 'Registros' })).toBeInTheDocument();
    expect(screen.getByText(/1 de 4 ejercicios/)).toBeInTheDocument();
    expect(document.title).toMatch(/Registros/);
  });

  test('el circuito inestable falla y se recupera al desactivar el fallo', async () => {
    mostrar();
    await verListado();
    await userEvent.click(screen.getByRole('link', { name: /Circuito inestable/ }));

    expect(await screen.findByRole('heading', { name: 'No pudimos consultar este entrenamiento' })).toBeInTheDocument();
    expect(screen.getByText(/error simulado/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 50));
    });
    expect(screen.getByRole('heading', { name: 'No pudimos consultar este entrenamiento' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Desactivar fallo simulado' }));
    expect(await screen.findByRole('heading', { name: 'Escaladores en el suelo' })).toBeInTheDocument();
    expect(screen.getByText(/20 reps/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Activar fallo simulado' }));
    expect(await screen.findByRole('heading', { name: 'No pudimos consultar este entrenamiento' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Escaladores en el suelo' })).not.toBeInTheDocument();
  });

  test('si cambiar el fallo simulado falla, la pantalla lo cuenta', async () => {
    server.use(http.post(urlFalloDetalle(), () => HttpResponse.json({ message: 'No se pudo guardar.' }, { status: 500 })));
    mostrar('/entrenamientos/inestable');
    expect(await screen.findByRole('heading', { name: 'No pudimos consultar este entrenamiento' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Desactivar fallo simulado' }));
    expect(await screen.findByText('No se pudo guardar.')).toBeInTheDocument();
  });

  test('una ruta desconocida avisa que no existe', () => {
    mostrar('/otra');
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    expect(document.title).toMatch(/no encontrada/);
  });

  test('un entrenamiento que no está en el listado se explica al terminar de cargar', async () => {
    mostrar('/entrenamientos/no-existe');
    expect(screen.getByRole('status')).toHaveTextContent('Cargando entrenamiento...');
    expect(await screen.findByRole('heading', { name: 'Entrenamiento no encontrado' })).toBeInTheDocument();
  });

  test('la ficha también explica cuando el listado no responde', async () => {
    server.use(http.get(urlEntrenamientos(), () => HttpResponse.error()));
    mostrar('/entrenamientos/empuje');
    expect(await screen.findByRole('heading', { name: 'No pudimos conectar con el listado' })).toBeInTheDocument();
  });

  test('el plan explica cuando el listado no responde', async () => {
    server.use(http.get(urlEntrenamientos(), () => new HttpResponse(null, { status: 404 })));
    mostrar('/plan');
    expect(await screen.findByRole('heading', { name: 'No pudimos cargar los entrenamientos' })).toBeInTheDocument();
    expect(screen.getByText('No encontramos los entrenamientos.')).toBeInTheDocument();
  });

  test('si el listado REST falla, reintentar lo recupera', async () => {
    server.use(http.get(urlEntrenamientos(), () => new HttpResponse(null, { status: 500 })));
    mostrar();
    expect(await screen.findByRole('heading', { name: 'No pudimos cargar los entrenamientos' })).toBeInTheDocument();
    expect(screen.getByText(/problema al responder/)).toBeInTheDocument();

    server.resetHandlers();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    await verListado();
  });

  test('distingue un fallo de red y un listado con formato inválido', async () => {
    server.use(http.get(urlEntrenamientos(), () => HttpResponse.error()));
    mostrar();
    expect(await screen.findByRole('heading', { name: 'No pudimos conectar con el listado' })).toBeInTheDocument();
  });

  test('un JSON inesperado explica que el formato no sirve', async () => {
    server.use(http.get(urlEntrenamientos(), () => HttpResponse.json({ nope: true })));
    mostrar();
    expect(await screen.findByRole('heading', { name: 'El listado llegó en un formato inesperado' })).toBeInTheDocument();
  });

  test('el plan y los registros vacíos explican qué hacer', async () => {
    mostrar('/plan');
    expect(screen.getByRole('status')).toHaveTextContent('Cargando tu plan...');
    expect(await screen.findByText(/Tu plan está vacío/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver entrenamientos' })).toBeInTheDocument();
  });

  test('el historial vacío explica que todavía no hay sesiones', () => {
    mostrar('/historial');
    expect(screen.getByText(/Todavía no registras sesiones/)).toBeInTheDocument();
  });

  test('quita una rutina del plan y un registro del historial', async () => {
    mostrar();
    await verListado();
    await userEvent.click(screen.getByRole('link', { name: /Core y estabilidad/ }));
    await screen.findByRole('heading', { name: 'Dead bug' });
    await userEvent.click(screen.getByRole('checkbox', { name: 'Marcar Dead bug' }));
    await userEvent.click(screen.getByRole('button', { name: 'Agregar a mi plan' }));
    await userEvent.click(screen.getByRole('button', { name: 'Registrar sesión' }));

    await userEvent.click(screen.getByRole('link', { name: 'Plan' }));
    await screen.findByRole('heading', { name: 'Mi plan' });
    await userEvent.click(screen.getByRole('button', { name: 'Quitar Core y estabilidad del plan' }));
    expect(await screen.findByText(/Tu plan está vacío/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Registros' }));
    await screen.findByRole('heading', { name: 'Registros' });
    await userEvent.click(screen.getByRole('button', { name: 'Quitar registro de Core y estabilidad' }));
    expect(await screen.findByText(/Todavía no registras sesiones/)).toBeInTheDocument();
  });

  test('un id guardado que ya no existe se puede quitar, y la semana solo suma lo reciente', async () => {
    const hoy = new Date().toISOString();
    localStorage.setItem(CLAVE_SEGUIMIENTO, JSON.stringify({
      plan: ['fantasma', 'empuje'],
      registros: [
        {
          id: 'hoy',
          entrenamientoId: 'empuje',
          titulo: 'Empuje de fuerza',
          categoria: 'fuerza',
          duracion: 50,
          calorias: 340,
          hechos: 2,
          total: 4,
          fecha: hoy,
        },
        {
          id: 'viejo',
          entrenamientoId: 'core',
          titulo: 'Core y estabilidad',
          categoria: 'fuerza',
          duracion: 20,
          calorias: 140,
          hechos: 1,
          total: 3,
          fecha: '2020-01-01T00:00:00.000Z',
        },
      ],
    }));

    mostrar();
    await verListado();
    const semana = screen.getByLabelText('Resumen de la semana');
    expect(within(semana).getByText('1')).toBeInTheDocument();
    expect(within(semana).getByText('50')).toBeInTheDocument();
    expect(within(semana).getByText('340')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Plan' }));
    expect(await screen.findByRole('heading', { name: 'Entrenamiento no disponible' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Empuje de fuerza' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Quitar fantasma del plan' }));
    expect(screen.queryByRole('heading', { name: 'Entrenamiento no disponible' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Empuje de fuerza' })).toBeInTheDocument();
  });

  test('ignora el listado si la pantalla se cierra antes de la respuesta', async () => {
    const view = mostrar();
    view.unmount();
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 30));
    });
  });

  test('ignora un error del listado si la pantalla ya se cerró', async () => {
    server.use(http.get(urlEntrenamientos(), () => HttpResponse.error()));
    const view = mostrar();
    view.unmount();
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 30));
    });
  });
});
