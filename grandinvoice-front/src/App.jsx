import SplashPage from './SplashPage';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Dashboard from './Dashboard';
import NuevoCliente from './NuevoCliente';
import NuevaFactura from './NuevaFactura';
import Productos from './Productos';
import HistorialFacturas from './HistorialFacturas';
import ConstructorVisual from './ConstructorVisual';
import VistaPreviaFactura from './VistaPreviaFactura';
import DetalleFactura from './DetalleFactura';
import FacturaPublica from './FacturaPublica';
import Registro from './components/Registro';
import Reportes from './Reportes';
import SeleccionEntorno from './SeleccionEntorno';
import Configuracion from './Configuracion';
import Layout from './Layout';

const RutaProtegida = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const RutaInicio = ({ conLayout }) => {
  const token = localStorage.getItem('token');
  return token ? conLayout(<Dashboard />) : <SplashPage />;
};

export default function App() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = '/';
  };

  const conLayout = (componente) => (
    <RutaProtegida>
      <Layout onLogout={handleLogout}>
        {componente}
      </Layout>
    </RutaProtegida>
  );

  return (
    <Routes>
      {/* RUTAS PÚBLICAS */}
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/ver-factura/:id" element={<FacturaPublica />} />

      {/* VISTA DE IMPRESIÓN A4 LIMPIA */}
      <Route
        path="/facturas/:id/imprimir"
        element={
          <RutaProtegida>
            <VistaPreviaFactura />
          </RutaProtegida>
        }
      />

      {/* RAÍZ: SPLASH PAGE SIN SESIÓN / CONSOLA CON SESIÓN */}
      <Route path="/" element={<RutaInicio conLayout={conLayout} />} />

      {/* RUTAS INTERNAS DENTRO DEL ESCENARIO */}
      <Route path="/entorno" element={conLayout(<SeleccionEntorno />)} />
      <Route path="/configuracion" element={conLayout(<Configuracion />)} />
      <Route path="/clientes/nuevo" element={conLayout(<NuevoCliente />)} />
      <Route path="/productos" element={conLayout(<Productos onLogout={handleLogout} />)} />
      <Route path="/facturas/nueva" element={conLayout(<NuevaFactura />)} />
      <Route path="/facturas/historial" element={conLayout(<HistorialFacturas />)} />
      <Route path="/factura/:id" element={conLayout(<DetalleFactura />)} />
      <Route path="/constructor" element={conLayout(<ConstructorVisual />)} />
      <Route path="/plantillas/constructor" element={conLayout(<ConstructorVisual />)} />
      <Route path="/reportes" element={conLayout(<Reportes />)} />

      {/* REDIRECCIÓN POR DEFECTO */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}