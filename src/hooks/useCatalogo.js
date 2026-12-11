import { useEffect, useState } from 'react';
import { getEntrenamientos } from '../api/entrenamientos';

export function useCatalogo() {
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    getEntrenamientos()
      .then((data) => {
        if (!activo) return;
        setEntrenamientos(data);
        setError(null);
      })
      .catch((err) => {
        if (!activo) return;
        setEntrenamientos([]);
        setError(err);
      })
      .finally(() => {
        if (!activo) return;
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [intento]);

  function reintentar() {
    setIntento((valor) => valor + 1);
  }

  return { entrenamientos, cargando, error, reintentar };
}
