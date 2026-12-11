// Create React App rellena PUBLIC_URL con la carpeta del sitio cuando
// package.json tiene homepage. En local y en GitHub Pages es la misma carpeta.

export function basePublica() {
  const publico = process.env.PUBLIC_URL || '';
  return publico.endsWith('/') ? publico.slice(0, -1) : publico;
}

export function urlEntrenamientos() {
  return `${basePublica()}/api/entrenamientos`;
}

export function urlFalloDetalle() {
  return `${basePublica()}/api/detalle/fallo`;
}

export function urlGraphql() {
  return `${basePublica()}/graphql`;
}
