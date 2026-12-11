import { useRef, useState } from 'react';
import {
  agregarAlPlan,
  guardarEstado,
  leerEstado,
  quitarDelPlan,
  quitarRegistro,
  registrarSesion,
} from '../seguimiento';

export function useSeguimiento() {
  const [estado, setEstado] = useState(leerEstado);
  const estadoRef = useRef(estado);
  estadoRef.current = estado;

  function actualizar(producir) {
    const siguiente = producir(estadoRef.current);
    estadoRef.current = siguiente;
    guardarEstado(siguiente);
    setEstado(siguiente);
  }

  return {
    plan: estado.plan,
    registros: estado.registros,
    estaEnPlan: (id) => estado.plan.includes(id),
    alternarPlan: (id) => actualizar((actual) => (
      actual.plan.includes(id) ? quitarDelPlan(actual, id) : agregarAlPlan(actual, id)
    )),
    quitarDelPlan: (id) => actualizar((actual) => quitarDelPlan(actual, id)),
    registrar: (registro) => actualizar((actual) => registrarSesion(actual, registro)),
    quitarRegistro: (id) => actualizar((actual) => quitarRegistro(actual, id)),
  };
}
