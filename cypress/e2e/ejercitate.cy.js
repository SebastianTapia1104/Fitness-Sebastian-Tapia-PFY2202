/* eslint-disable no-undef */
// Cypress recorre la aplicación como lo haría una persona.
// El service worker de MSW responde el listado REST y el detalle GraphQL.

const inicio = '/fitness-Sebastian-Tapia-PFY2202/';

describe('Ejercítate - pruebas E2E', () => {
  beforeEach(() => {
    cy.visit(inicio);
  });

  it('muestra los entrenamientos del listado', () => {
    cy.contains('h1', 'Ejercítate').should('be.visible');
    cy.contains('h2', 'Entrenamientos').should('be.visible');
    cy.contains('h3', 'Empuje de fuerza').should('be.visible');
    cy.contains('50 min').should('be.visible');
    cy.contains('Fuerza').should('be.visible');
    cy.contains('h3', 'Carrera por intervalos').should('be.visible');
    cy.contains('Cardio').should('be.visible');
  });

  it('busca una rutina y después filtra por categoría', () => {
    cy.get('#busqueda').type('cadera');
    cy.contains('h3', 'Movilidad de cadera').should('be.visible');
    cy.contains('h3', 'Empuje de fuerza').should('not.exist');

    cy.contains('button', 'Fuerza').click();
    cy.contains('No hay entrenamientos que coincidan con la búsqueda.').should('be.visible');

    cy.get('#busqueda').clear();
    cy.contains('h3', 'Empuje de fuerza').should('be.visible');
    cy.contains('h3', 'Movilidad de cadera').should('not.exist');

    cy.contains('button', 'HIIT').click();
    cy.contains('h3', 'HIIT metabólico').should('be.visible');
    cy.contains('h3', 'Circuito inestable').should('be.visible');
    cy.contains('h3', 'Empuje de fuerza').should('not.exist');
  });

  it('abre un entrenamiento y muestra ejercicios, repeticiones y calorías', () => {
    cy.contains('h3', 'Empuje de fuerza').click();
    cy.contains('h2', 'Empuje de fuerza').should('be.visible');
    cy.contains('h3', 'Press de banca').should('be.visible');
    cy.contains('4 series').should('be.visible');
    cy.contains('8 reps').should('be.visible');
    cy.contains('90 s de descanso').should('be.visible');
    cy.contains('340').should('be.visible');
    cy.contains('kcal').should('be.visible');

    cy.contains('a', 'Entrenamientos').click();
    cy.contains('h3', 'Carrera por intervalos').click();
    cy.contains('Sin descanso').should('be.visible');
    cy.contains('5 min').should('be.visible');
  });

  it('sigue una rutina en el plan y registra la sesión', () => {
    cy.contains('h3', 'Empuje de fuerza').click();
    cy.contains('button', 'Agregar a mi plan').click();
    cy.contains('button', 'Quitar de mi plan').should('be.visible');

    cy.contains('label', 'Marcar Press de banca').click();
    cy.contains('1 de 4 ejercicios').should('be.visible');
    cy.contains('button', 'Registrar sesión').click();
    cy.contains('Sesión registrada').should('be.visible');

    cy.contains('a', 'Plan').click();
    cy.contains('h2', 'Mi plan').should('be.visible');
    cy.contains('a', 'Seguir Empuje de fuerza').should('be.visible');

    cy.contains('a', 'Registros').click();
    cy.contains('h2', 'Registros').should('be.visible');
    cy.contains('h3', 'Empuje de fuerza').should('be.visible');
    cy.contains('1 de 4 ejercicios').should('be.visible');
    cy.contains('340 kcal').should('be.visible');
  });

  it('recupera el detalle cuando el circuito inestable deja de fallar', () => {
    cy.contains('h3', 'Circuito inestable').click();
    cy.contains('h2', 'No pudimos consultar este entrenamiento').should('be.visible');
    cy.contains('error simulado').should('be.visible');

    cy.contains('button', 'Desactivar fallo simulado').click();
    cy.contains('h3', 'Escaladores en el suelo').should('be.visible');
    cy.contains('180').should('be.visible');

    cy.contains('button', 'Activar fallo simulado').click();
    cy.contains('h2', 'No pudimos consultar este entrenamiento').should('be.visible');
    cy.contains('h3', 'Escaladores en el suelo').should('not.exist');
  });
});
