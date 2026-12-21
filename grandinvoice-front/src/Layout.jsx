import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  IconUsers,
  IconPackage,
  IconFilePlus,
  IconHistory,
  IconChart,
  IconLayout,
  IconSettings,
  IconLogout,
  IconPlus
} from './Iconos';
import './theme.css';

const ESCENARIOS = {
  automotriz: {
    id: 'automotriz',
    etiqueta: 'Automotriz & Taller',
    subtitulo: 'CONSOLA DE SERVICIO Y FLOTAS',
    accionPrincipal: 'Nueva Orden / Factura',
    labelClientes: 'Propietarios & Flotas',
    labelCatalogo: 'Repuestos & Servicios',
    labelHistorial: 'Órdenes & Caja'
  },
  industrial: {
    id: 'industrial',
    etiqueta: 'Industrial & Técnico',
    subtitulo: 'ESTACIÓN DE CONTROL Y PROYECTOS',
    accionPrincipal: 'Emitir Comprobante',
    labelClientes: 'Cuentas Corporativas',
    labelCatalogo: 'Equipos & Insumos',
    labelHistorial: 'Bitácora Financiera'
  },
  general: {
    id: 'general',
    etiqueta: 'Comercio & Estudio',
    subtitulo: 'MOSTRADOR DE GESTIÓN COMERCIAL',
    accionPrincipal: 'Nuevo Comprobante',
    labelClientes: 'Directorio de Clientes',
    labelCatalogo: 'Catálogo de Productos',
    labelHistorial: 'Historial y Finanzas'
  }
};

function detectarEscenarioInicial(tipoEmpresa = '') {
  const t = String(tipoEmpresa || '').toLowerCase();
  if (t.includes('auto') || t.includes('mecan') || t.includes('taller') || t.includes('vehic') || t.includes('music')) {
    return 'automotriz';
  }
  if (t.includes('indus') || t.includes('tecn') || t.includes('ing') || t.includes('repair') || t.includes('school')) {
    return 'industrial';
  }
  return 'general';
}

export default function Layout({ children, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [agujaActiva, setAgujaActiva] = useState(false);

  const usuarioGuardado = (() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('usuario') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  })();

  const escenario = (() => {
    const guardado = localStorage.getItem('gi_escenario_preview');
    return guardado && ESCENARIOS[guardado]
      ? guardado
      : detectarEscenarioInicial(usuarioGuardado?.tipo_empresa);
  })();

  useEffect(() => {
    document.documentElement.setAttribute('data-escenario', escenario);
  }, [escenario, location.pathname]);

  const cfg = ESCENARIOS[escenario];

  const itemsMenu = [
    { ruta: '/', Icono: IconUsers, texto: cfg.labelClientes },
    { ruta: '/productos', Icono: IconPackage, texto: cfg.labelCatalogo },
    { ruta: '/facturas/nueva', Icono: IconFilePlus, texto: 'Emitir Documento' },
    { ruta: '/facturas/historial', Icono: IconHistory, texto: cfg.labelHistorial },
    { ruta: '/reportes', Icono: IconChart, texto: 'Reportes & Métricas' },
    { ruta: '/plantillas/constructor', Icono: IconLayout, texto: 'Diseño Hoja A4' }
  ];

  const irA = (ruta) => {
    navigate(ruta);
    setMenuAbierto(false);
  };

  return (
    <div className="gi-shell">
      {/* BARRA LATERAL OPERATIVA */}
      <aside className={`gi-rail ${menuAbierto ? 'open' : ''}`}>
        <div>
          <div className="gi-brand-plate">
            <div className="gi-brand-title">
              <span>GrandInvoice</span>
              <span className="gi-led" title="Sistema activo" />
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-rail-muted)', marginTop: '0.3rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {usuarioGuardado?.nombre_empresa || 'Espacio de Trabajo'}
            </div>
          </div>

          <div className="gi-nav-label">Operación</div>
          <nav className="gi-nav-group">
            {itemsMenu.map((item) => {
              const IconoComp = item.Icono;
              const activo = location.pathname === item.ruta;
              return (
                <button
                  key={item.ruta}
                  onClick={() => irA(item.ruta)}
                  className={`gi-nav-btn ${activo ? 'active' : ''}`}
                >
                  <span className="gi-nav-icon">
                    <IconoComp size={16} />
                  </span>
                  <span>{item.texto}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* CONFIGURACIÓN Y SESIÓN */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <button
            onClick={() => irA('/configuracion')}
            className={`gi-nav-btn ${location.pathname === '/configuracion' ? 'active' : ''}`}
          >
            <span className="gi-nav-icon">
              <IconSettings size={16} />
            </span>
            <span>Configuración</span>
          </button>

          <button
            onClick={onLogout}
            className="gi-nav-btn"
            style={{ color: '#fca5a5' }}
          >
            <span className="gi-nav-icon">
              <IconLogout size={16} />
            </span>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="gi-main">
        <header className="gi-stage-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <button className="gi-mobile-toggle" onClick={() => setMenuAbierto(!menuAbierto)}>
              Menú
            </button>

            <div
              className="gi-stage-widget"
              onMouseEnter={() => setAgujaActiva(true)}
              onMouseLeave={() => setAgujaActiva(false)}
            >
              {escenario === 'automotriz' && (
                <svg width="42" height="28" viewBox="0 0 46 32" fill="none">
                  <path d="M5 27 A18 18 0 0 1 41 27" stroke="#9fa7b3" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M5 27 A18 18 0 0 1 32 11" stroke="#c2410c" strokeWidth="3.5" strokeLinecap="round" />
                  <line
                    x1="23"
                    y1="27"
                    x2={agujaActiva ? '36' : '14'}
                    y2={agujaActiva ? '15' : '14'}
                    stroke="#181b20"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    style={{ transition: 'all 0.45s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  <circle cx="23" cy="27" r="3" fill="#c2410c" />
                </svg>
              )}

              {escenario === 'industrial' && (
                <svg width="42" height="28" viewBox="0 0 46 32" fill="none">
                  <rect x="3" y="4" width="40" height="24" rx="4" stroke="#1d4e89" strokeWidth="2" />
                  <line x1="3" y1="16" x2="43" y2="16" stroke="#97a6b8" strokeWidth="1" strokeDasharray="3 2" />
                  <line x1="23" y1="4" x2="23" y2="28" stroke="#97a6b8" strokeWidth="1" strokeDasharray="3 2" />
                  <circle
                    cx={agujaActiva ? '31' : '15'}
                    cy="16"
                    r="4"
                    fill="#9c5221"
                    style={{ transition: 'all 0.4s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                </svg>
              )}

              {escenario === 'general' && (
                <svg width="42" height="28" viewBox="0 0 46 32" fill="none">
                  <rect x="7" y="18" width="32" height="9" rx="3" fill="#2d5a4c" />
                  <path
                    d="M17 18 V11 C17 8 29 8 29 11 V18"
                    stroke="#b84a27"
                    strokeWidth="3"
                    strokeLinecap="round"
                    style={{
                      transform: agujaActiva ? 'translateY(2px)' : 'translateY(0)',
                      transition: 'transform 0.25s ease'
                    }}
                  />
                </svg>
              )}

              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
                  {cfg.subtitulo}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.92rem' }}>
                  {itemsMenu.find((i) => i.ruta === location.pathname)?.texto || 'Espacio Operativo'}
                </div>
              </div>
            </div>
          </div>

          <button
            className="gi-btn-primary"
            onMouseEnter={() => setAgujaActiva(true)}
            onMouseLeave={() => setAgujaActiva(false)}
            onClick={() => navigate('/facturas/nueva')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <IconPlus size={16} />
            <span>{cfg.accionPrincipal}</span>
          </button>
        </header>

        <main key={location.pathname} className="gi-workspace">
          {children}
        </main>
      </div>
    </div>
  );
}