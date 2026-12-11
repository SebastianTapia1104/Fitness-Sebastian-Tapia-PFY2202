export const CLAVE_SEGUIMIENTO = 'ejercitate.seguimiento';

export function estadoVacio() {
  return { plan: [], registros: [] };
}

function esRegistro(valor) {
  return Boolean(
    valor
    && typeof valor.id === 'string'
    && typeof valor.entrenamientoId === 'string'
    && typeof valor.titulo === 'string'
    && typeof valor.categoria === 'string'
    && typeof valor.duracion === 'number'
    && typeof valor.calorias === 'number'
    && typeof valor.hechos === 'number'
    && typeof valor.total === 'number'
    && typeof valor.fecha === 'string',
  );
}

export function leerEstado() {
  try {
    const raw = localStorage.getItem(CLAVE_SEGUIMIENTO);
    if (!raw) return estadoVacio();
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.plan) || !Array.isArray(data.registros)) {
      return estadoVacio();
    }
    return {
      plan: data.plan.filter((id) => typeof id === 'string' && id),
      registros: data.registros.filter(esRegistro),
    };
  } catch {
    return estadoVacio();
  }
}

export function guardarEstado(estado) {
  localStorage.setItem(CLAVE_SEGUIMIENTO, JSON.stringify(estado));
}

export function agregarAlPlan(estado, id) {
  if (estado.plan.includes(id)) return estado;
  return { ...estado, plan: [...estado.plan, id] };
}

export function quitarDelPlan(estado, id) {
  return { ...estado, plan: estado.plan.filter((item) => item !== id) };
}

export function crearRegistro({
  entrenamientoId,
  titulo,
  categoria,
  duracion,
  calorias,
  hechos,
  total,
  ahora = new Date(),
}) {
  return {
    id: `${entrenamientoId}-${ahora.getTime()}`,
    entrenamientoId,
    titulo,
    categoria,
    duracion,
    calorias,
    hechos,
    total,
    fecha: ahora.toISOString(),
  };
}

export function registrarSesion(estado, registro) {
  return { ...estado, registros: [...estado.registros, registro] };
}

export function quitarRegistro(estado, id) {
  return { ...estado, registros: estado.registros.filter((item) => item.id !== id) };
}
