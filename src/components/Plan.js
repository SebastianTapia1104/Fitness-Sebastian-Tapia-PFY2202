import { Link } from 'react-router-dom';
import { etiquetaCategoria, textoDuracion, tituloErrorListado } from '../formato';
import { Aviso, Cargando } from './Estados';

export function Plan({ entrenamientos, cargando, error, reintentar, seguimiento }) {
  if (cargando) return <Cargando texto="Cargando tu plan..." />;
  if (error) {
    return (
      <Aviso
        titulo={tituloErrorListado(error)}
        detalle={error.message}
        accion="Reintentar"
        onAccion={reintentar}
      />
    );
  }

  return (
    <section className="seccion">
      <h2>Mi plan</h2>
      {seguimiento.plan.length === 0 ? (
        <div className="vacio">
          <p>Tu plan está vacío. Agrega una rutina desde el listado para seguirla.</p>
          <Link className="boton boton-primario" to="/">Ver entrenamientos</Link>
        </div>
      ) : (
        <>
          <p className="intro">Estas son las rutinas que decidiste seguir.</p>
          <ul className="lista">
            {seguimiento.plan.map((id) => {
              const item = entrenamientos.find((entrenamiento) => entrenamiento.id === id);
              if (!item) {
                return (
                  <li key={id} className="tarjeta estatica">
                    <div>
                      <h3>Entrenamiento no disponible</h3>
                      <p>Ya no está en el listado.</p>
                    </div>
                    <button type="button" className="boton boton-peligro" onClick={() => seguimiento.quitarDelPlan(id)}>
                      Quitar {id} del plan
                    </button>
                  </li>
                );
              }
              return (
                <li key={id} className="tarjeta estatica">
                  <div>
                    <p className={`etiqueta cat-${item.categoria}`}>{etiquetaCategoria(item.categoria)}</p>
                    <h3>{item.titulo}</h3>
                    <p className="nivel">{textoDuracion(item.duracion)} · {item.nivel}</p>
                  </div>
                  <Link className="boton boton-primario" to={`/entrenamientos/${item.id}`}>
                    Seguir {item.titulo}
                  </Link>
                  <button type="button" className="boton boton-peligro" onClick={() => seguimiento.quitarDelPlan(item.id)}>
                    Quitar {item.titulo} del plan
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
