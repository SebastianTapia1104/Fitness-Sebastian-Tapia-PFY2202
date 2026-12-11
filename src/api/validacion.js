const CATEGORIAS = ['fuerza', 'cardio', 'movilidad', 'hiit'];

export function esEntrenamientoResumen(valor) {
  return Boolean(
    valor
    && typeof valor.id === 'string' && valor.id
    && typeof valor.titulo === 'string' && valor.titulo
    && typeof valor.duracion === 'number' && valor.duracion > 0
    && CATEGORIAS.includes(valor.categoria)
    && typeof valor.nivel === 'string' && valor.nivel
    && typeof valor.resumen === 'string' && valor.resumen,
  );
}

export function esListadoEntrenamientos(valor) {
  return Array.isArray(valor) && valor.every(esEntrenamientoResumen);
}

export function esEjercicio(valor) {
  return Boolean(
    valor
    && typeof valor.id === 'string' && valor.id
    && typeof valor.nombre === 'string' && valor.nombre
    && typeof valor.series === 'number' && valor.series > 0
    && typeof valor.repeticiones === 'string' && valor.repeticiones
    && typeof valor.descanso === 'number' && valor.descanso >= 0
    && typeof valor.musculo === 'string' && valor.musculo,
  );
}

export function esRespuestaDetalle(body) {
  const detalle = body && body.data && body.data.entrenamiento;
  if (!detalle || typeof detalle !== 'object') return false;
  return typeof detalle.id === 'string'
    && Boolean(detalle.id)
    && typeof detalle.calorias === 'number'
    && detalle.calorias >= 0
    && Array.isArray(detalle.ejercicios)
    && detalle.ejercicios.every(esEjercicio);
}

export function esEstadoFallo(valor) {
  return Boolean(valor) && typeof valor.activo === 'boolean';
}
