import { gql } from '@apollo/client';

export const DETALLE_ENTRENAMIENTO = gql`
  query DetalleEntrenamiento($id: ID!) {
    entrenamiento(id: $id) {
      id
      calorias
      ejercicios {
        id
        nombre
        series
        repeticiones
        descanso
        musculo
      }
    }
  }
`;
