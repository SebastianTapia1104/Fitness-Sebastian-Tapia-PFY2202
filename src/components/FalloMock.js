export function FalloMock({ detalle, onReintentar }) {
  return (
    <main className="recuperacion">
      <div className="recuperacion-caja" role="alert">
        <p className="etiqueta">Servicio simulado</p>
        <h1>No pudimos iniciar la aplicación</h1>
        <p>
          El servicio mock no logró iniciarse al abrir Ejercítate.
          Sin ese servicio no hay entrenamientos ni ejercicios para mostrar.
        </p>
        <p>
          Recarga la página o pulsa reintentar. Si sigue igual, revisa que
          {' '}
          <code>mockServiceWorker.js</code>
          {' '}
          esté en la carpeta public.
        </p>
        {detalle ? <p className="detalle">{detalle}</p> : null}
        <button type="button" className="boton boton-primario" onClick={onReintentar}>Reintentar</button>
      </div>
    </main>
  );
}
