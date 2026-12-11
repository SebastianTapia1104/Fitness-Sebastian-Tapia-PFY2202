export const CATEGORIAS = [
  { id: 'todas', etiqueta: 'Todos' },
  { id: 'fuerza', etiqueta: 'Fuerza' },
  { id: 'cardio', etiqueta: 'Cardio' },
  { id: 'movilidad', etiqueta: 'Movilidad' },
  { id: 'hiit', etiqueta: 'HIIT' },
];

const ETIQUETAS = {
  fuerza: 'Fuerza',
  cardio: 'Cardio',
  movilidad: 'Movilidad',
  hiit: 'HIIT',
};

export function etiquetaCategoria(categoria) {
  return ETIQUETAS[categoria] || categoria;
}

export function textoDuracion(minutos) {
  return `${minutos} min`;
}

export function textoSeries(series) {
  return series === 1 ? '1 serie' : `${series} series`;
}

export function textoRepeticiones(valor) {
  if (/\d/.test(valor) && /[a-záéíóúñ]/i.test(valor)) return valor;
  return `${valor} reps`;
}

export function textoDescanso(segundos) {
  if (segundos <= 0) return 'Sin descanso';
  return `${segundos} s de descanso`;
}

export function textoFecha(iso) {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(fecha);
}

export function tituloDeRuta(pathname) {
  if (pathname.startsWith('/entrenamientos')) return 'Entrenamiento · Ejercítate';
  if (pathname.startsWith('/plan')) return 'Mi plan · Ejercítate';
  if (pathname.startsWith('/historial')) return 'Registros · Ejercítate';
  if (pathname === '/') return 'Ejercítate';
  return 'Página no encontrada · Ejercítate';
}

export function tituloErrorListado(error) {
  if (error && error.name === 'FormatError') return 'El listado llegó en un formato inesperado';
  if (error && error.name === 'NetworkError') return 'No pudimos conectar con el listado';
  return 'No pudimos cargar los entrenamientos';
}

export function filtrarEntrenamientos(lista, { texto, categoria }) {
  const consulta = texto.trim().toLowerCase();
  return lista.filter((item) => {
    if (categoria !== 'todas' && item.categoria !== categoria) return false;
    if (!consulta) return true;
    const bolsa = `${item.titulo} ${item.resumen} ${item.nivel} ${etiquetaCategoria(item.categoria)}`.toLowerCase();
    return bolsa.includes(consulta);
  });
}

export function inicioDeSemana(fecha) {
  const copia = new Date(fecha.getTime());
  const dia = copia.getDay();
  const delta = dia === 0 ? 6 : dia - 1;
  copia.setHours(0, 0, 0, 0);
  copia.setDate(copia.getDate() - delta);
  return copia;
}

export function resumenSemana(registros, ahora = new Date()) {
  const inicio = inicioDeSemana(ahora);
  const vigentes = registros.filter((registro) => {
    const fecha = new Date(registro.fecha);
    return !Number.isNaN(fecha.getTime()) && fecha >= inicio;
  });
  return {
    sesiones: vigentes.length,
    minutos: vigentes.reduce((suma, registro) => suma + registro.duracion, 0),
    calorias: vigentes.reduce((suma, registro) => suma + registro.calorias, 0),
  };
}
