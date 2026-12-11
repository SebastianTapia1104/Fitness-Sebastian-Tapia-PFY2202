import { useEffect } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { basePublica } from './api/base';
import { tituloDeRuta } from './formato';
import { useCatalogo } from './hooks/useCatalogo';
import { useSeguimiento } from './hooks/useSeguimiento';
import { Catalogo } from './components/Catalogo';
import { Detalle } from './components/Detalle';
import { Historial } from './components/Historial';
import { IconoInicio, IconoPlan, IconoRegistros } from './components/Iconos';
import { NoEncontrada } from './components/Estados';
import { Plan } from './components/Plan';

function claseEnlace({ isActive }) {
  return isActive ? 'menu-enlace activo' : 'menu-enlace';
}

function Titulo() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = tituloDeRuta(pathname);
  }, [pathname]);
  return null;
}

function App() {
  const catalogo = useCatalogo();
  const seguimiento = useSeguimiento();

  return (
    <BrowserRouter basename={basePublica() || undefined}>
      <Titulo />
      <div className="pagina">
        <a className="saltar" href="#contenido">Saltar al contenido</a>
        <header className="cabecera">
          <div className="marco">
            <Link to="/" className="marca">
              <span className="logo" aria-hidden="true">E</span>
              <span>
                <h1>Ejercítate</h1>
                <small>Seguimiento de entrenamientos</small>
              </span>
            </Link>
            <nav className="menu" aria-label="Secciones">
              <NavLink to="/" end className={claseEnlace}>
                <IconoInicio />
                <span>Inicio</span>
              </NavLink>
              <NavLink to="/plan" className={claseEnlace}>
                <IconoPlan />
                <span>Plan</span>
              </NavLink>
              <NavLink to="/historial" className={claseEnlace}>
                <IconoRegistros />
                <span>Registros</span>
              </NavLink>
            </nav>
          </div>
        </header>
        <main id="contenido" className="contenido">
          <div className="marco">
            <Routes>
              <Route path="/" element={<Catalogo {...catalogo} seguimiento={seguimiento} />} />
              <Route
                path="/entrenamientos/:id"
                element={(
                  <Detalle
                    entrenamientos={catalogo.entrenamientos}
                    cargandoCatalogo={catalogo.cargando}
                    errorCatalogo={catalogo.error}
                    reintentarCatalogo={catalogo.reintentar}
                    seguimiento={seguimiento}
                  />
                )}
              />
              <Route path="/plan" element={<Plan {...catalogo} seguimiento={seguimiento} />} />
              <Route path="/historial" element={<Historial seguimiento={seguimiento} />} />
              <Route path="*" element={<NoEncontrada />} />
            </Routes>
          </div>
        </main>
        <footer className="pie">
          <div className="marco">
            <p>Ejercítate. Elige una rutina, síguela y registra la sesión.</p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
