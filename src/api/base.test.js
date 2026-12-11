import { basePublica, urlEntrenamientos, urlFalloDetalle, urlGraphql } from './base';

// La carpeta pública cambia entre Jest (raíz) y el sitio publicado.
// Estas pruebas fijan PUBLIC_URL y lo devuelven al terminar.

describe('rutas del mock', () => {
  const anterior = process.env.PUBLIC_URL;

  afterEach(() => {
    if (anterior === undefined) delete process.env.PUBLIC_URL;
    else process.env.PUBLIC_URL = anterior;
  });

  test('usa la carpeta de GitHub Pages y le quita la barra final', () => {
    process.env.PUBLIC_URL = '/Fitness-Sebastian-Tapia-PFY2202/';
    expect(basePublica()).toBe('/Fitness-Sebastian-Tapia-PFY2202');
    expect(urlEntrenamientos()).toBe('/Fitness-Sebastian-Tapia-PFY2202/api/entrenamientos');
    expect(urlFalloDetalle()).toBe('/Fitness-Sebastian-Tapia-PFY2202/api/detalle/fallo');
    expect(urlGraphql()).toBe('/Fitness-Sebastian-Tapia-PFY2202/graphql');
  });

  test('respeta una carpeta sin barra final', () => {
    process.env.PUBLIC_URL = '/fitness';
    expect(basePublica()).toBe('/fitness');
    expect(urlGraphql()).toBe('/fitness/graphql');
  });

  test('en la raíz no antepone carpeta', () => {
    process.env.PUBLIC_URL = '';
    expect(basePublica()).toBe('');
    expect(urlEntrenamientos()).toBe('/api/entrenamientos');
  });
});
