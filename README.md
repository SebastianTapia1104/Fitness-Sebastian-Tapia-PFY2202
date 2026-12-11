# Ejercítate

Registro de entrenamientos hecho con React. Quien entra elige una rutina, marca los ejercicios que va completando y guarda la sesión. También puede dejar rutinas en un plan para seguirlas después. No hay un backend real: Mock Service Worker intercepta las peticiones en el navegador.

La página usa un fondo negro, tarjetas oscuras y acentos azul y dorado, en la línea visual de Hevy.

## Qué hace

- Lista los entrenamientos con `GET /api/entrenamientos`. Cada rutina trae título, duración, categoría (fuerza, cardio, movilidad o HIIT), nivel y un resumen. Esa parte usa REST.
- Al abrir una rutina consulta el detalle con GraphQL, en `POST /graphql`, operación `DetalleEntrenamiento`. La respuesta trae los ejercicios, las series, las repeticiones, el descanso y las calorías.
- La navegación está en React Router: inicio, ficha del entrenamiento, plan, registros y página no encontrada.
- El plan y los registros quedan en el navegador. No se envían a un servidor.
- Muestra carga, listados vacíos y errores. Circuito inestable empieza con un error simulado de GraphQL. Al desactivarlo, Reintentar no hace falta: el detalle aparece. Si se activa de nuevo, la consulta vuelve a fallar.

## Rutas

| Ruta | Contenido |
|---|---|
| `/` | Entrenamientos, búsqueda, filtro por categoría y resumen de la semana |
| `/entrenamientos/empuje` | Ejercicios, repeticiones y calorías |
| `/entrenamientos/intervalos` | Incluye un bloque sin descanso |
| `/entrenamientos/inestable` | Error simulado de GraphQL. Se puede desactivar y volver a activar |
| `/plan` | Rutinas marcadas para seguir |
| `/historial` | Sesiones registradas |
| `/otra` | Página no encontrada |

## Calidad del código

ESLint revisa `src` con las reglas de Create React App y la regla `no-console` en aviso. La configuración está en `eslintConfig` dentro de `package.json` (`react-app` y `react-app/jest`). El comando falla si aparece un aviso o un error:

```bash
npm run lint
```

La salida de la última ejecución está en `evidencias/npm-run-lint.txt`. Terminó sin avisos.

## Pruebas

Hay dos niveles, y los dos usan el mismo mock.

### Unitarias e integradas

Jest ejecuta las pruebas. React Testing Library recorre la pantalla como lo haría una persona: busca, filtra, abre una rutina, marca ejercicios, registra la sesión y revisa el plan. MSW, en `src/mocks/server.js`, responde todas las integraciones: el listado REST, el cambio del fallo simulado y la consulta GraphQL `DetalleEntrenamiento`.

Las pruebas están agrupadas por pieza:

- `src/api`, `src/apollo`, `src/formato` y `src/seguimiento` revisan las respuestas, el formato y lo que se guarda en el navegador.
- `src/components` revisa la carga, los avisos y la pantalla de recuperación del mock.
- `src/App.integracion.test.js` recorre los flujos completos.
- `src/mocks` revisa las respuestas del mock, incluido el error de Circuito inestable.

```bash
npm run test:coverage
```

El umbral del proyecto exige al menos 90% en sentencias, funciones y líneas. La actividad pide un mínimo de 70% en esos tres aspectos, y la pauta da el puntaje completo desde 90%.

La salida de la última ejecución está en `evidencias/npm-test-coverage.txt`: 10 suites y 64 pruebas aprobadas.

| Aspecto | Resultado |
|---|---|
| Sentencias (Stmts) | 100% |
| Funciones (Funcs) | 100% |
| Líneas (Lines) | 100% |
| Ramas (Branch) | 98.81% |

### End to end

Cypress, en `cypress/e2e/ejercitate.cy.js`, abre la aplicación en el navegador y hace cinco recorridos. El service worker de MSW responde dentro de esa misma página:

1. El listado muestra título, duración y categoría.
2. La búsqueda y el filtro por categoría reducen el listado.
3. En Empuje de fuerza se ven ejercicios, repeticiones, descanso y calorías.
4. La rutina se agrega al plan y, al marcar un ejercicio, la sesión queda en Registros.
5. Circuito inestable parte con error; al desactivar el fallo aparecen sus ejercicios, y al activarlo el error vuelve.

Con la aplicación ya iniciada (`npm start`):

```bash
npm run e2e
```

La actividad pide al menos 4 pruebas. Hay 5, y las cinco pasaron. La salida de `npm run e2e` está en `evidencias/npm-run-e2e.txt`; ese archivo acredita el resultado de los casos automatizados.

## Cómo verlo en local

```bash
npm install
npm start
```

Con el `homepage` del proyecto, la aplicación queda en http://localhost:3000/Fitness-Sebastian-Tapia-PFY2202/

## GitHub Pages

El repositorio es [Fitness-Sebastian-Tapia-PFY2202](https://github.com/SebastianTapia1104/Fitness-Sebastian-Tapia-PFY2202). El nombre sigue el patrón de la actividad (`fitness-nombre-apellido-siglaCurso`) y es el que está en `homepage`.

El sitio publicado queda en https://SebastianTapia1104.github.io/Fitness-Sebastian-Tapia-PFY2202/

`npm run deploy` genera la compilación, copia `index.html` como `404.html` para que las rutas sigan funcionando al recargar, y la publica en la rama `gh-pages`.
