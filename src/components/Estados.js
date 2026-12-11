import { Link } from 'react-router-dom';

export function Cargando({ texto }) {
  return <p className="cargando" role="status">{texto}</p>;
}

export function Aviso({ titulo, detalle, accion, onAccion }) {
  return (
    <div className="aviso" role="alert">
      <h2>{titulo}</h2>
      {detalle ? <p>{detalle}</p> : null}
      {accion ? (
        <button type="button" className="boton boton-primario" onClick={onAccion}>{accion}</button>
      ) : null}
    </div>
  );
}

export function NoEncontrada({ titulo = 'Página no encontrada', mensaje = 'Esa ruta no existe en Ejercítate.' }) {
  return (
    <section className="seccion vacio">
      <h2>{titulo}</h2>
      <p>{mensaje}</p>
      <Link className="boton boton-primario" to="/">Volver a entrenamientos</Link>
    </section>
  );
}
