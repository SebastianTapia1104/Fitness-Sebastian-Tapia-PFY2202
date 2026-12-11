function Icono({ children }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icono">
      {children}
    </svg>
  );
}

export function IconoInicio() {
  return (
    <Icono>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5.2v-6.2H10.2V21H5a1 1 0 0 1-1-1v-9.5Z" />
    </Icono>
  );
}

export function IconoPlan() {
  return (
    <Icono>
      <path d="M8 4.5h8A2.5 2.5 0 0 1 18.5 7v12.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V7A2.5 2.5 0 0 1 8 4.5Z" />
      <path d="M9 4.5h6V6a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V4.5Z" />
      <path d="M8.5 12h7M8.5 16h5" />
    </Icono>
  );
}

export function IconoRegistros() {
  return (
    <Icono>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5l3 2" />
    </Icono>
  );
}

export function IconoFlecha() {
  return (
    <Icono>
      <path d="m9 6 6 6-6 6" />
    </Icono>
  );
}
