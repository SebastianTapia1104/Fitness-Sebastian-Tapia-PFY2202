import { etiquetaCategoria, textoDuracion, textoFecha } from '../formato';

export function Historial({ seguimiento }) {
  const registros = [...seguimiento.registros].reverse();

  return (
    <section className="seccion">
      <h2>Registros</h2>
      {registros.length === 0 ? (
        <p className="vacio-texto">Todavía no registras sesiones. Cuando completes una rutina, aparecerá aquí.</p>
      ) : (
        <>
          <p className="intro">Sesiones que ya registraste.</p>
          <ul className="lista">
            {registros.map((registro) => (
              <li key={registro.id} className="tarjeta estatica">
                <div>
                  <p className={`etiqueta cat-${registro.categoria}`}>{etiquetaCategoria(registro.categoria)}</p>
                  <h3>{registro.titulo}</h3>
                  <p className="nivel">{textoFecha(registro.fecha)}</p>
                  <p>
                    {textoDuracion(registro.duracion)}
                    {' · '}
                    {registro.hechos}
                    {' de '}
                    {registro.total}
                    {' ejercicios · '}
                    {registro.calorias}
                    {' kcal'}
                  </p>
                </div>
                <button
                  type="button"
                  className="boton boton-peligro"
                  onClick={() => seguimiento.quitarRegistro(registro.id)}
                >
                  Quitar registro de {registro.titulo}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
