import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FalloMock } from './FalloMock';

describe('pantalla cuando el mock no inicia', () => {
  test('muestra el detalle y permite reintentar', async () => {
    const onReintentar = jest.fn();
    render(<FalloMock detalle="se acabó el tiempo" onReintentar={onReintentar} />);
    expect(screen.getByRole('heading', { name: 'No pudimos iniciar la aplicación' })).toBeInTheDocument();
    expect(screen.getByText('se acabó el tiempo')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onReintentar).toHaveBeenCalledTimes(1);
  });

  test('funciona aunque no haya un detalle técnico', () => {
    render(<FalloMock onReintentar={() => {}} />);
    expect(screen.getByText(/mockServiceWorker.js/)).toBeInTheDocument();
  });
});
