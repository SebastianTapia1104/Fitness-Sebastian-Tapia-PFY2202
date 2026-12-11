import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Aviso, Cargando, NoEncontrada } from './Estados';

describe('estados de la pantalla', () => {
  test('muestra la carga', () => {
    render(<Cargando texto="Cargando entrenamientos..." />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando entrenamientos...');
  });

  test('el aviso puede traer detalle y una acción', async () => {
    const onAccion = jest.fn();
    render(<Aviso titulo="No pudimos cargar" detalle="Inténtalo otra vez" accion="Reintentar" onAccion={onAccion} />);
    expect(screen.getByRole('heading', { name: 'No pudimos cargar' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onAccion).toHaveBeenCalled();
  });

  test('el aviso también puede ser solo un título', () => {
    render(<Aviso titulo="Solo el título" />);
    expect(screen.getByRole('heading', { name: 'Solo el título' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('la página no encontrada ofrece volver al listado', () => {
    render(
      <MemoryRouter>
        <NoEncontrada />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver a entrenamientos' })).toHaveAttribute('href', '/');
  });

  test('puede explicar que un entrenamiento no está en el listado', () => {
    render(
      <MemoryRouter>
        <NoEncontrada titulo="Entrenamiento no encontrado" mensaje="Ese entrenamiento no está en el listado." />
      </MemoryRouter>,
    );
    expect(screen.getByText('Ese entrenamiento no está en el listado.')).toBeInTheDocument();
  });
});
