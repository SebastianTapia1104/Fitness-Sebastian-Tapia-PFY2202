import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CATEGORIAS,
  etiquetaCategoria,
  filtrarEntrenamientos,
  resumenSemana,
  textoDuracion,
  tituloErrorListado,
} from '../formato';
import { IconoFlecha } from './Iconos';
import { Aviso, Cargando } from './Estados';

export function Catalogo({ entrenamientos, cargando, error, reintentar, seguimiento }) {
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const semana = resumenSemana(seguimiento.registros);

  return (
    <section className="seccion">
      <h2>Entrenamientos</h2>
      <p className="intro">Elige una rutina, síguela y registra la sesión.</p>

      <section className="semana" aria-label="Resumen de la semana">
        <p className="semana-titulo">Esta semana</p>
        <ul>
          <li><strong>{semana.sesiones}</strong><span>Sesiones</span></li>
          <li><strong>{semana.minutos}</strong><span>Minutos</span></li>
          <li><strong>{semana.calorias}</strong><span>kcal</span></li>
        </ul>
      </section>

      <form className="buscar" role="search" onSubmit={(evento) => evento.preventDefault()}>
        <label className="sr" htmlFor="busqueda">Buscar entrenamiento</label>
        <input
          id="busqueda"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder="Buscar por nombre o músculo"
          autoComplete="off"
        />
      </form>

      <div className="filtros" role="group" aria-label="Filtrar por categoría">
        {CATEGORIAS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip"
            aria-pressed={categoria === item.id}
            onClick={() => setCategoria(item.id)}
          >
            {item.etiqueta}
          </button>
        ))}
      </div>

      {cargando && <Cargando texto="Cargando entrenamientos..." />}
      {!cargando && error && (
        <Aviso
          titulo={tituloErrorListado(error)}
          detalle={error.message}
          accion="Reintentar"
          onAccion={reintentar}
        />
      )}
      {!cargando && !error && (
        <Listado entrenamientos={filtrarEntrenamientos(entrenamientos, { texto, categoria })} />
      )}
    </section>
  );
}

function Listado({ entrenamientos }) {
  if (entrenamientos.length === 0) {
    return <p className="vacio-texto">No hay entrenamientos que coincidan con la búsqueda.</p>;
  }

  return (
    <ul className="lista">
      {entrenamientos.map((item) => (
        <li key={item.id}>
          <Link to={`/entrenamientos/${item.id}`} className={`tarjeta borde-${item.categoria}`}>
            <span className="tarjeta-cuerpo">
              <span className="tarjeta-meta">
                <span className={`etiqueta cat-${item.categoria}`}>{etiquetaCategoria(item.categoria)}</span>
                <span>{textoDuracion(item.duracion)}</span>
              </span>
              <h3>{item.titulo}</h3>
              <p>{item.resumen}</p>
              <p className="nivel">{item.nivel}</p>
            </span>
            <IconoFlecha />
          </Link>
        </li>
      ))}
    </ul>
  );
}
