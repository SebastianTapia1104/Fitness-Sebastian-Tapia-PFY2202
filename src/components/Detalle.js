import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { fijarFalloDetalle } from '../api/entrenamientos';
import { DETALLE_ENTRENAMIENTO } from '../graphql/detalle';
import {
  etiquetaCategoria,
  textoDescanso,
  textoDuracion,
  textoRepeticiones,
  textoSeries,
  tituloErrorListado,
} from '../formato';
import { crearRegistro } from '../seguimiento';
import { Aviso, Cargando, NoEncontrada } from './Estados';

export function Detalle({
  entrenamientos,
  cargandoCatalogo,
  errorCatalogo,
  reintentarCatalogo,
  seguimiento,
}) {
  const { id } = useParams();
  const resumen = entrenamientos.find((item) => item.id === id);
  const { data, loading, error, refetch } = useQuery(DETALLE_ENTRENAMIENTO, {
    variables: { id },
    skip: !resumen,
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  });
  const [marcados, setMarcados] = useState([]);
  const [mensaje, setMensaje] = useState(null);
  const [falloActivo, setFalloActivo] = useState(true);
  const [ajustando, setAjustando] = useState(false);
  const [errorAjuste, setErrorAjuste] = useState(null);

  useEffect(() => {
    setMarcados([]);
    setMensaje(null);
  }, [id]);

  if (cargandoCatalogo) return <Cargando texto="Cargando entrenamiento..." />;
  if (errorCatalogo) {
    return (
      <Aviso
        titulo={tituloErrorListado(errorCatalogo)}
        detalle={errorCatalogo.message}
        accion="Reintentar"
        onAccion={reintentarCatalogo}
      />
    );
  }
  if (!resumen) {
    return (
      <NoEncontrada
        titulo="Entrenamiento no encontrado"
        mensaje="Ese entrenamiento no está en el listado."
      />
    );
  }

  const detalle = !error && data ? data.entrenamiento : null;
  let textoFallo = 'Desactivar fallo simulado';
  if (ajustando) textoFallo = 'Actualizando...';
  else if (!falloActivo) textoFallo = 'Activar fallo simulado';

  function alternarMarca(ejercicioId) {
    setMarcados((actual) => (
      actual.includes(ejercicioId)
        ? actual.filter((item) => item !== ejercicioId)
        : [...actual, ejercicioId]
    ));
    setMensaje(null);
  }

  function registrar() {
    if (marcados.length === 0) {
      setMensaje({
        tipo: 'error',
        texto: 'Marca al menos un ejercicio para registrar la sesión.',
      });
      return;
    }
    seguimiento.registrar(crearRegistro({
      entrenamientoId: resumen.id,
      titulo: resumen.titulo,
      categoria: resumen.categoria,
      duracion: resumen.duracion,
      calorias: detalle.calorias,
      hechos: marcados.length,
      total: detalle.ejercicios.length,
    }));
    setMensaje({
      tipo: 'ok',
      texto: 'Sesión registrada. Puedes verla en Registros.',
    });
  }

  async function alternarFallo() {
    const siguiente = !falloActivo;
    setAjustando(true);
    setErrorAjuste(null);
    try {
      await fijarFalloDetalle(siguiente);
      setFalloActivo(siguiente);
      await refetch();
    } catch (err) {
      setErrorAjuste(err.message || 'No pudimos cambiar el fallo simulado.');
    } finally {
      setAjustando(false);
    }
  }

  return (
    <article className="seccion detalle">
      <Link className="volver" to="/">Entrenamientos</Link>
      <p className={`etiqueta cat-${resumen.categoria}`}>{etiquetaCategoria(resumen.categoria)}</p>
      <h2>{resumen.titulo}</h2>
      <p className="intro">{resumen.resumen}</p>
      <p className="meta">{textoDuracion(resumen.duracion)} · {resumen.nivel}</p>

      {id === 'inestable' && (
        <div className="simulacion">
          <p>
            {falloActivo
              ? 'El detalle de este entrenamiento está fallando a propósito.'
              : 'El fallo simulado está desactivado.'}
          </p>
          <button type="button" onClick={alternarFallo} disabled={ajustando}>{textoFallo}</button>
          {errorAjuste ? <p role="alert">{errorAjuste}</p> : null}
        </div>
      )}

      {loading && <Cargando texto="Cargando ejercicios..." />}
      {!loading && error && (
        <Aviso
          titulo="No pudimos consultar este entrenamiento"
          detalle={error.message}
          accion="Reintentar"
          onAccion={() => refetch()}
        />
      )}
      {!loading && detalle && (
        <>
          <p className="calorias">
            <strong>{detalle.calorias}</strong>
            <span>kcal</span>
          </p>
          <p className="progreso">{marcados.length} de {detalle.ejercicios.length} ejercicios</p>
          <ul className="ejercicios">
            {detalle.ejercicios.map((ejercicio) => {
              const activo = marcados.includes(ejercicio.id);
              return (
                <li key={ejercicio.id} className={activo ? 'ejercicio hecho' : 'ejercicio'}>
                  <label className="check">
                    <span>
                      <h3>{ejercicio.nombre}</h3>
                      <p className="musculo">{ejercicio.musculo}</p>
                      <p className="series">
                        {textoSeries(ejercicio.series)}
                        {' · '}
                        {textoRepeticiones(ejercicio.repeticiones)}
                        {' · '}
                        {textoDescanso(ejercicio.descanso)}
                      </p>
                    </span>
                    <input
                      type="checkbox"
                      checked={activo}
                      aria-label={`Marcar ${ejercicio.nombre}`}
                      onChange={() => alternarMarca(ejercicio.id)}
                    />
                    <span className="sr">Marcar {ejercicio.nombre}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          {mensaje && (
            <p
              role={mensaje.tipo === 'error' ? 'alert' : 'status'}
              className={mensaje.tipo === 'error' ? 'mensaje-error' : 'mensaje-ok'}
            >
              {mensaje.texto}
            </p>
          )}
          <button type="button" className="boton boton-primario" onClick={registrar}>
            Registrar sesión
          </button>
        </>
      )}

      <button
        type="button"
        className="boton boton-secundario"
        onClick={() => seguimiento.alternarPlan(resumen.id)}
      >
        {seguimiento.estaEnPlan(resumen.id) ? 'Quitar de mi plan' : 'Agregar a mi plan'}
      </button>
    </article>
  );
}
