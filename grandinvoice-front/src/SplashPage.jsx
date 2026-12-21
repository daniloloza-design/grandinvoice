import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconLayout,
  IconUsers,
  IconPackage,
  IconChart,
  IconCheck,
  IconBriefcase
} from './Iconos';
import './theme.css';

const sProps = (size = 16) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  style: { flexShrink: 0 }
});

const IconArrowRight = () => (
  <svg {...sProps(16)}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const IconFileCheck = () => (
  <svg {...sProps(18)}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="m9 15 2 2 4-4" />
  </svg>
);

const CABINAS_DEMO = {
  automotriz: {
    tab: 'Taller Mecánico',
    codigo: 'CAB-AUTO-01',
    titulo: 'Consola Taller Mecánico y Automotriz',
    subtitulo: 'Órdenes de trabajo, placa/VIN, repuestos y garantía por kilometraje.',
    docTipo: 'ORDEN / FACTURA',
    docFolio: '#FAC-1048',
    cliente: 'Flota Transporte Andino S.A.',
    detalle1: 'Mantenimiento preventivo 40,000 km + Diagnóstico escáner',
    detalle2: 'Kit de filtros originales + Aceite sintético 5W-30',
    total: '$485.00',
    cobrado: '$14,280.00',
    pendiente: '$1,940.00',
    docsMes: '64'
  },
  logistica: {
    tab: 'Logística y Flota',
    codigo: 'CAB-LOG-02',
    titulo: 'Estación de Carga, Rutas y Guías',
    subtitulo: 'Control de remitente, consignatario, fletes y guías de remisión.',
    docTipo: 'GUÍA DE ENTREGA',
    docFolio: '#GDE-0392',
    cliente: 'Distribuidora Comercial del Sur',
    detalle1: 'Flete ruta troncal · Unidad #04 (Carga paletizada)',
    detalle2: 'Seguro de tránsito y custodia de mercancía',
    total: '$720.00',
    cobrado: '$28,650.00',
    pendiente: '$3,120.00',
    docsMes: '112'
  },
  comercio: {
    tab: 'Comercio y Retail',
    codigo: 'CAB-POS-03',
    titulo: 'Mostrador Comercial e Inventario',
    subtitulo: 'Descuento automático de stock, SKU, cotizaciones y recibos rápidos.',
    docTipo: 'FACTURA VENTA',
    docFolio: '#FAC-2891',
    cliente: 'Inversiones Comerciales Nova',
    detalle1: 'Lote equipamiento punto de venta (× 3 unidades)',
    detalle2: 'Garantía extendida y soporte de puesta en marcha',
    total: '$1,140.00',
    cobrado: '$19,410.00',
    pendiente: '$860.00',
    docsMes: '148'
  },
  consultoria: {
    tab: 'Servicios y Estudio',
    codigo: 'CAB-PRO-04',
    titulo: 'Consultoría, Ingeniería y Proyectos',
    subtitulo: 'Cotizaciones convertibles en 1 clic, hitos de proyecto y retenciones.',
    docTipo: 'COTIZACIÓN PRO',
    docFolio: '#COT-0174',
    cliente: 'Grupo Industrial Pacífico',
    detalle1: 'Implementación de arquitectura y automatización',
    detalle2: 'Licenciamiento anual y capacitación operativa',
    total: '$2,350.00',
    cobrado: '$32,900.00',
    pendiente: '$4,500.00',
    docsMes: '39'
  }
};

export default function SplashPage() {
  const [cabinaActiva, setCabinaActiva] = useState('automotriz');
  const demo = CABINAS_DEMO[cabinaActiva];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        .gi-splash-nav {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(244, 243, 238, 0.92);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--border-color);
        }
        .gi-splash-hero {
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          gap: 2.5rem;
          align-items: center;
          padding: 3.5rem 0 3rem;
        }
        .gi-splash-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }
        .gi-splash-features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }
        @media (max-width: 940px) {
          .gi-splash-hero {
            grid-template-columns: 1fr;
            padding: 2.25rem 0 2rem;
            gap: 2rem;
          }
          .gi-splash-steps,
          .gi-splash-features {
            grid-template-columns: 1fr;
          }
          .gi-splash-nav-links {
            display: none !important;
          }
        }
      `}</style>

      {/* BARRA SUPERIOR */}
      <header className="gi-splash-nav">
        <div
          style={{
            maxWidth: '1160px',
            margin: '0 auto',
            padding: '0.9rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}
        >
          {/* MARCA */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                background: 'var(--bg-rail)',
                color: '#f5f4ef',
                padding: '0.45rem 0.8rem',
                borderRadius: '8px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '1.08rem',
                letterSpacing: '-0.01em'
              }}
            >
              <span>GrandInvoice</span>
              <span className="gi-led" />
            </div>
          </Link>

          {/* ENLACES DE SECCIÓN */}
          <nav className="gi-splash-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
            <a href="#cabinas" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
              Ecosistemas
            </a>
            <a href="#flujo" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
              Flujo en 3 Pasos
            </a>
            <a href="#capacidades" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
              Herramientas
            </a>
          </nav>

          {/* ACCIONES DE ACCESO */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Link
              to="/login"
              style={{
                padding: '0.58rem 0.95rem',
                borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-surface)',
                color: 'var(--text-main)',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.88rem'
              }}
            >
              Iniciar Sesión
            </Link>
            <Link
              to="/registro"
              className="gi-btn-primary"
              style={{
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1.05rem',
                fontSize: '0.88rem'
              }}
            >
              <span>Crear Cuenta</span>
              <IconArrowRight />
            </Link>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main style={{ flex: 1 }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '0 1.25rem' }}>
          {/* HERO + SIMULADOR DE CABINAS */}
          <section id="cabinas" className="gi-splash-hero">
            {/* COLUMNA IZQUIERDA: PROPUESTA DE VALOR */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  border: '1px solid rgba(196, 81, 44, 0.25)',
                  padding: '0.32rem 0.75rem',
                  borderRadius: '999px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  marginBottom: '1.15rem'
                }}
              >
                <span>Paso 1 · Plataforma Multidocumento</span>
              </div>

              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2.15rem, 4.2vw, 3.2rem)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.03em',
                  color: 'var(--text-main)',
                  margin: '0 0 1.1rem 0'
                }}
              >
                Facturación y control operativo adaptado a la{' '}
                <span style={{ color: 'var(--accent)' }}>cabina de tu industria</span>.
              </h1>

              <p
                style={{
                  fontSize: '1.05rem',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                  margin: '0 0 1.75rem 0',
                  maxWidth: '540px'
                }}
              >
                Olvídate de formularios genéricos. Configura tu entorno visual en segundos y emite facturas, cotizaciones, recibos y guías de entrega con diseño A4 personalizado y control de inventario en tiempo real.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center', marginBottom: '1.75rem' }}>
                <Link
                  to="/registro"
                  className="gi-btn-primary"
                  style={{
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.9rem 1.45rem',
                    fontSize: '1rem'
                  }}
                >
                  <span>Activar mi Espacio Gratis</span>
                  <IconArrowRight />
                </Link>

                <Link
                  to="/login"
                  style={{
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.88rem 1.3rem',
                    borderRadius: 'var(--radius-btn)',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-main)',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    boxShadow: '0 2px 0 rgba(0,0,0,0.05)'
                  }}
                >
                  <span>Entrar a mi Consola</span>
                </Link>
              </div>

              {/* PUNTOS CLAVE */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <IconCheck size={15} />
                  <span>11 Ecosistemas preconfigurados</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <IconCheck size={15} />
                  <span>Constructor A4 con tu logotipo</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <IconCheck size={15} />
                  <span>Exportación Excel (CSV) y PDF</span>
                </span>
              </div>
            </div>

            {/* COLUMNA DERECHA: SIMULADOR TÁCTIL DE CABINA */}
            <div
              style={{
                background: 'var(--bg-rail)',
                color: 'var(--text-rail)',
                borderRadius: '16px',
                padding: '1.35rem',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: '0 22px 45px rgba(28, 33, 30, 0.18)'
              }}
            >
              {/* BARRA SUPERIOR DE LA CONSOLA */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  paddingBottom: '0.9rem',
                  marginBottom: '1rem',
                  borderBottom: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="gi-led" />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', letterSpacing: '0.06em', color: 'var(--text-rail-muted)' }}>
                    SIMULADOR DE CABINA · {demo.codigo}
                  </span>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-rail-muted)' }}>
                  VISTA EN VIVO
                </span>
              </div>

              {/* SELECTOR DE INDUSTRIAS */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.15rem' }}>
                {Object.entries(CABINAS_DEMO).map(([clave, item]) => {
                  const activa = cabinaActiva === clave;
                  return (
                    <button
                      key={clave}
                      type="button"
                      onClick={() => setCabinaActiva(clave)}
                      style={{
                        border: activa ? '1px solid var(--accent)' : '1px solid rgba(255,255,255,0.12)',
                        background: activa ? 'var(--accent)' : 'var(--bg-rail-card)',
                        color: activa ? '#fff' : 'var(--text-rail-muted)',
                        padding: '0.4rem 0.72rem',
                        borderRadius: '7px',
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {item.tab}
                    </button>
                  );
                })}
              </div>

              {/* CABECERA DE LA CABINA ACTIVA */}
              <div
                style={{
                  background: 'var(--bg-rail-card)',
                  borderRadius: '10px',
                  padding: '0.95rem 1rem',
                  marginBottom: '1rem',
                  border: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.05rem', color: '#f8fafc', marginBottom: '0.2rem' }}>
                  {demo.titulo}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-rail-muted)' }}>
                  {demo.subtitulo}
                </div>
              </div>

              {/* KPIs EN VIVO DE LA CABINA */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem', marginBottom: '1rem' }}>
                <div style={{ background: 'rgba(0,0,0,0.22)', padding: '0.7rem', borderRadius: '8px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-rail-muted)' }}>COBRADO</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.98rem', color: '#4ade80', marginTop: '0.15rem' }}>
                    {demo.cobrado}
                  </div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.22)', padding: '0.7rem', borderRadius: '8px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-rail-muted)' }}>POR COBRAR</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.98rem', color: '#fbbf24', marginTop: '0.15rem' }}>
                    {demo.pendiente}
                  </div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.22)', padding: '0.7rem', borderRadius: '8px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-rail-muted)' }}>DOCS / MES</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.98rem', color: '#f8fafc', marginTop: '0.15rem' }}>
                    {demo.docsMes}
                  </div>
                </div>
              </div>

              {/* MINI HOJA A4 PREVIEW */}
              <div
                style={{
                  background: 'var(--bg-surface)',
                  color: 'var(--text-main)',
                  borderRadius: '10px',
                  padding: '1rem',
                  border: '1px solid var(--border-strong)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-strong)', paddingBottom: '0.55rem', marginBottom: '0.65rem' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', fontWeight: 700, color: 'var(--accent)' }}>
                    {demo.docTipo}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700 }}>
                    {demo.docFolio}
                  </span>
                </div>

                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.45rem' }}>
                  {demo.cliente}
                </div>

                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '0.75rem' }}>
                  <span>• {demo.detalle1}</span>
                  <span>• {demo.detalle2}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.55rem' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    TOTAL DOCUMENTO
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1.08rem', color: 'var(--secondary)' }}>
                    {demo.total}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* SECCIÓN FLUJO EN 3 PASOS */}
          <section id="flujo" style={{ padding: '2.5rem 0' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.35rem' }}>
                Puesta en Marcha
              </div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.8rem', letterSpacing: '-0.02em' }}>
                De cero a tu primer comprobante en 3 pasos
              </h2>
            </div>

            <div className="gi-splash-steps">
              {[
                {
                  paso: 'PASO 01',
                  titulo: 'Explora las Cabinas',
                  desc: 'Prueba cómo GrandInvoice adapta sus bloques e indicadores según el giro real de tu operación.',
                  estado: 'Estás aquí'
                },
                {
                  paso: 'PASO 02',
                  titulo: 'Crea tu Espacio de Trabajo',
                  desc: 'Registra el nombre de tu empresa y tu correo en menos de 30 segundos, sin tarjetas ni contratos.',
                  estado: 'Siguiente paso'
                },
                {
                  paso: 'PASO 03',
                  titulo: 'Elige tu Entorno y Emite',
                  desc: 'Selecciona tu industria, sube tu logotipo en la hoja A4 y comienza a facturar o cotizar al instante.',
                  estado: 'Operación total'
                }
              ].map((item, idx) => (
                <div
                  key={item.paso}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    borderTop: idx === 0 ? '4px solid var(--accent)' : '4px solid var(--secondary)',
                    borderRadius: 'var(--radius-card)',
                    padding: '1.45rem',
                    boxShadow: 'var(--shadow-tactile)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent)' }}>
                      {item.paso}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', padding: '0.2rem 0.5rem', borderRadius: '6px', background: 'var(--bg-surface-alt)', color: 'var(--text-muted)' }}>
                      {item.estado}
                    </span>
                  </div>
                  <h3 style={{ margin: '0 0 0.45rem 0', fontFamily: 'var(--font-display)', fontSize: '1.18rem' }}>
                    {item.titulo}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.55, color: 'var(--text-muted)' }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* SECCIÓN CAPACIDADES OPERATIVAS */}
          <section id="capacidades" style={{ padding: '2rem 0 3.5rem' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.35rem' }}>
                Herramientas Integradas
              </div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.8rem', letterSpacing: '-0.02em' }}>
                Todo lo que tu administración necesita en una sola consola
              </h2>
            </div>

            <div className="gi-splash-features">
              {[
                {
                  icono: <IconFileCheck />,
                  titulo: 'Emisión Multidocumento',
                  desc: 'Genera Facturas, Cotizaciones convertibles a factura en un clic, Recibos de cobro, Guías de entrega y Notas de crédito.'
                },
                {
                  icono: <IconLayout size={18} />,
                  titulo: 'Constructor Visual A4',
                  desc: 'Reordena secciones de tu plantilla, sube el logotipo de tu empresa y previsualiza el formato de impresión al instante.'
                },
                {
                  icono: <IconPackage size={18} />,
                  titulo: 'Catálogo e Inventario Vivo',
                  desc: 'Controla existencias por SKU, alertas de stock bajo y carga rápida de productos o servicios al emitir cada documento.'
                },
                {
                  icono: <IconUsers size={18} />,
                  titulo: 'Directorio de Clientes',
                  desc: 'Centraliza empresas, contactos y el historial completo de facturación y saldos pendientes por cada cliente.'
                },
                {
                  icono: <IconChart size={18} />,
                  titulo: 'Reportes y Exportación CSV',
                  desc: 'Visualiza ventas cobradas, cuentas por cobrar, impuestos recaudados, retenciones y descarga tus libros listos para Excel.'
                },
                {
                  icono: <IconBriefcase size={18} />,
                  titulo: '11 Ecosistemas Especializados',
                  desc: 'Desde talleres mecánicos, transporte y gastronomía hasta consultoría, academias, salud y comercio minorista.'
                }
              ].map((feat) => (
                <div
                  key={feat.titulo}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-card)',
                    padding: '1.35rem',
                    boxShadow: 'var(--shadow-tactile)'
                  }}
                >
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '9px',
                      background: 'var(--bg-surface-alt)',
                      border: '1px solid var(--border-strong)',
                      color: 'var(--secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '0.85rem'
                    }}
                  >
                    {feat.icono}
                  </div>
                  <h3 style={{ margin: '0 0 0.4rem 0', fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
                    {feat.titulo}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--text-muted)' }}>
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* BANNER FINAL DE CONVERSIÓN */}
          <section style={{ paddingBottom: '3.5rem' }}>
            <div
              style={{
                background: 'var(--bg-rail)',
                color: 'var(--text-rail)',
                borderRadius: '16px',
                padding: '2.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1.5rem',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              <div style={{ maxWidth: '580px' }}>
                <h2 style={{ margin: '0 0 0.45rem 0', fontFamily: 'var(--font-display)', fontSize: '1.65rem', color: '#f8fafc' }}>
                  Listo para configurar tu cabina de facturación
                </h2>
                <p style={{ margin: 0, color: 'var(--text-rail-muted)', fontSize: '0.94rem' }}>
                  Crea tu cuenta ahora y pasa directamente a elegir el entorno visual de tu empresa.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link
                  to="/registro"
                  className="gi-btn-primary"
                  style={{
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.85rem 1.35rem'
                  }}
                >
                  <span>Crear Cuenta Ahora</span>
                  <IconArrowRight />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* PIE DE PÁGINA */}
      <footer style={{ borderTop: '1px solid var(--border-color)', background: 'var(--bg-surface)', padding: '1.25rem' }}>
        <div
          style={{
            maxWidth: '1160px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            fontSize: '0.82rem',
            color: 'var(--text-muted)'
          }}
        >
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-main)' }}>
            GrandInvoice · Estación de Facturación Modular
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
            © {new Date().getFullYear()} Todos los derechos reservados
          </span>
        </div>
      </footer>
    </div>
  );
}