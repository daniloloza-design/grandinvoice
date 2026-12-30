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

const TEXTOS = {
  es: {
    navPlantillas: 'Plantillas A4',
    navFlujo: 'Flujo en 3 Pasos',
    navHerramientas: 'Herramientas',
    btnLogin: 'Iniciar Sesión',
    btnRegistro: 'Crear Cuenta',
    badgeHero: 'Plataforma Multidocumento e Inventario',
    tituloPre: 'Facturación, inventario y diseño A4 con ',
    tituloAccent: 'control total de tu negocio',
    subtitulo:
      'Emite facturas, cotizaciones, recibos y guías de entrega en segundos. Personaliza tu hoja A4 con tu logotipo, elige plantillas adaptadas a tu rubro y controla tu stock en tiempo real.',
    ctaPrimario: 'Activar mi Espacio Gratis',
    ctaSecundario: 'Entrar a mi Consola',
    check1: 'Plantillas A4 por rubro',
    check2: 'Control de inventario vivo',
    check3: 'Exportación Excel (CSV) y PDF',
    consolaHeader: 'PLANTILLAS A4 · VISTA EN VIVO',
    kpiCobrado: 'COBRADO',
    kpiPendiente: 'POR COBRAR',
    kpiDocs: 'DOCS / MES',
    totalDoc: 'TOTAL DOCUMENTO',
    flujoTag: 'Puesta en Marcha',
    flujoTitulo: 'De cero a tu primer comprobante en 3 pasos',
    pasos: [
      {
        num: 'PASO 01',
        estado: '30 segundos',
        titulo: 'Crea tu Cuenta Empresarial',
        desc: 'Registra el nombre de tu empresa y correo para entrar directo a tu consola operativa, sin pasos intermedios.'
      },
      {
        num: 'PASO 02',
        estado: 'Personalizable',
        titulo: 'Carga Catálogo y Logotipo A4',
        desc: 'Agrega tus productos o servicios con stock y elige una plantilla base para tu hoja de impresión.'
      },
      {
        num: 'PASO 03',
        estado: 'Operación total',
        titulo: 'Emite, Cobra y Exporta',
        desc: 'Genera facturas o cotizaciones, comparte el enlace público con tus datos de pago y descarga tus reportes.'
      }
    ],
    capTag: 'Herramientas Integradas',
    capTitulo: 'Todo lo que tu administración necesita en una sola consola',
    capacidades: [
      {
        titulo: 'Emisión Multidocumento',
        desc: 'Genera Facturas, Cotizaciones convertibles a factura en un clic, Recibos de cobro, Guías de entrega y Notas de crédito.'
      },
      {
        titulo: 'Constructor Visual A4',
        desc: 'Reordena bloques de tu plantilla, sube el logotipo de tu empresa y previsualiza el formato de impresión al instante.'
      },
      {
        titulo: 'Catálogo e Inventario Vivo',
        desc: 'Controla existencias por SKU, alertas de stock bajo y carga rápida de productos o servicios al emitir cada documento.'
      },
      {
        titulo: 'Directorio de Clientes',
        desc: 'Centraliza empresas, contactos y el historial completo de facturación y saldos pendientes por cada cliente.'
      },
      {
        titulo: 'Reportes y Exportación CSV',
        desc: 'Visualiza ventas cobradas, cuentas por cobrar, impuestos recaudados, retenciones y descarga tus libros listos para Excel.'
      },
      {
        titulo: 'Plantillas y Temas por Rubro',
        desc: 'Elige estructuras prearmadas para talleres, transporte, comercio, gimnasios o consultoría sin complicar tu flujo.'
      }
    ],
    bannerTitulo: 'Listo para ordenar tu facturación e inventario',
    bannerDesc: 'Crea tu cuenta gratuita y empieza a emitir documentos profesionales hoy mismo.',
    bannerBtn: 'Crear Cuenta Ahora',
    footerBrand: 'GrandInvoice · Estación de Facturación e Inventario',
    footerRights: 'Todos los derechos reservados',
    plantillas: {
      automotriz: {
        tab: 'Taller Mecánico',
        codigo: 'TPL-AUTO-01',
        titulo: 'Plantilla A4 · Taller Mecánico y Automotriz',
        subtitulo: 'Bloques listos para diagnóstico, repuestos y garantía de servicio.',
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
        codigo: 'TPL-LOG-02',
        titulo: 'Plantilla A4 · Carga, Rutas y Guías',
        subtitulo: 'Formato estructurado para fletes, unidades y guías de entrega.',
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
        codigo: 'TPL-POS-03',
        titulo: 'Plantilla A4 · Mostrador e Inventario',
        subtitulo: 'Descuento automático de stock, SKU, cotizaciones y recibos rápidos.',
        docTipo: 'FACTURA VENTA',
        docFolio: '#FAC-2891',
        cliente: 'Inversiones Comerciales Nova',
        detalle1: 'Lote equipamiento punto de venta (× 3 unidades)',
        detalle2: 'Garantía extendida y puesta en marcha',
        total: '$1,140.00',
        cobrado: '$19,410.00',
        pendiente: '$860.00',
        docsMes: '148'
      },
      consultoria: {
        tab: 'Servicios y Estudio',
        codigo: 'TPL-PRO-04',
        titulo: 'Plantilla A4 · Consultoría y Proyectos',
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
    }
  },
  en: {
    navPlantillas: 'A4 Templates',
    navFlujo: '3-Step Flow',
    navHerramientas: 'Tools',
    btnLogin: 'Sign In',
    btnRegistro: 'Create Account',
    badgeHero: 'Multi-Document & Inventory Platform',
    tituloPre: 'Billing, inventory, and A4 design with ',
    tituloAccent: 'total control of your business',
    subtitulo:
      'Issue invoices, quotes, receipts, and delivery notes in seconds. Customize your A4 layout with your logo, pick industry-ready templates, and track stock in real time.',
    ctaPrimario: 'Start Free Workspace',
    ctaSecundario: 'Open My Console',
    check1: 'Industry A4 templates',
    check2: 'Live inventory control',
    check3: 'Excel (CSV) & PDF export',
    consolaHeader: 'A4 TEMPLATES · LIVE PREVIEW',
    kpiCobrado: 'COLLECTED',
    kpiPendiente: 'RECEIVABLE',
    kpiDocs: 'DOCS / MO',
    totalDoc: 'DOCUMENT TOTAL',
    flujoTag: 'Quick Setup',
    flujoTitulo: 'From zero to your first invoice in 3 steps',
    pasos: [
      {
        num: 'STEP 01',
        estado: '30 seconds',
        titulo: 'Create Your Business Account',
        desc: 'Register your company name and email to jump straight into your console with zero extra hurdles.'
      },
      {
        num: 'STEP 02',
        estado: 'Customizable',
        titulo: 'Load Catalog & A4 Logo',
        desc: 'Add your products or services with stock levels and choose a starter template for your print sheet.'
      },
      {
        num: 'STEP 03',
        estado: 'Full operation',
        titulo: 'Issue, Get Paid & Export',
        desc: 'Create invoices or quotes, share the public link with your payment details, and export your reports.'
      }
    ],
    capTag: 'Built-In Tools',
    capTitulo: 'Everything your back office needs in a single console',
    capacidades: [
      {
        titulo: 'Multi-Document Billing',
        desc: 'Create Invoices, 1-click convertible Quotes, Payment Receipts, Delivery Notes, and Credit Memos.'
      },
      {
        titulo: 'Visual A4 Builder',
        desc: 'Reorder template blocks, upload your company logo, and preview the print layout on the spot.'
      },
      {
        titulo: 'Live Catalog & Inventory',
        desc: 'Track SKU stock levels, low-inventory alerts, and fast item lookup while drafting any document.'
      },
      {
        titulo: 'Client Directory',
        desc: 'Centralize companies, contacts, full billing history, and pending balances per customer.'
      },
      {
        titulo: 'Reports & CSV Export',
        desc: 'Monitor collected revenue, receivables, taxes, withholdings, and download Excel-ready spreadsheets.'
      },
      {
        titulo: 'Industry Templates & Themes',
        desc: 'Pick ready-made layouts for auto shops, logistics, retail, gyms, or consulting without clutter.'
      }
    ],
    bannerTitulo: 'Ready to streamline your billing and inventory',
    bannerDesc: 'Create your free account and start issuing professional documents today.',
    bannerBtn: 'Create Account Now',
    footerBrand: 'GrandInvoice · Billing & Inventory Station',
    footerRights: 'All rights reserved',
    plantillas: {
      automotriz: {
        tab: 'Auto Repair',
        codigo: 'TPL-AUTO-01',
        titulo: 'A4 Template · Auto Repair & Service Shop',
        subtitulo: 'Ready-made blocks for diagnostics, parts, and service warranty.',
        docTipo: 'WORK ORDER / INVOICE',
        docFolio: '#INV-1048',
        cliente: 'Andean Fleet Transport Inc.',
        detalle1: '40,000 km preventive maintenance + OBD scanner diagnostics',
        detalle2: 'OEM filter kit + 5W-30 full synthetic oil',
        total: '$485.00',
        cobrado: '$14,280.00',
        pendiente: '$1,940.00',
        docsMes: '64'
      },
      logistica: {
        tab: 'Logistics & Fleet',
        codigo: 'TPL-LOG-02',
        titulo: 'A4 Template · Freight, Routes & Dispatch',
        subtitulo: 'Structured layout for freight charges, fleet units, and delivery notes.',
        docTipo: 'DELIVERY NOTE',
        docFolio: '#DLV-0392',
        cliente: 'Southern Commercial Distributors',
        detalle1: 'Main corridor freight · Unit #04 (Palletized cargo)',
        detalle2: 'Transit insurance and cargo custody',
        total: '$720.00',
        cobrado: '$28,650.00',
        pendiente: '$3,120.00',
        docsMes: '112'
      },
      comercio: {
        tab: 'Retail & Store',
        codigo: 'TPL-POS-03',
        titulo: 'A4 Template · Counter Sales & Inventory',
        subtitulo: 'Automatic stock deduction, SKU tracking, quotes, and fast receipts.',
        docTipo: 'SALES INVOICE',
        docFolio: '#INV-2891',
        cliente: 'Nova Commercial Ventures',
        detalle1: 'Point-of-sale hardware bundle (× 3 units)',
        detalle2: 'Extended warranty and on-site setup',
        total: '$1,140.00',
        cobrado: '$19,410.00',
        pendiente: '$860.00',
        docsMes: '148'
      },
      consultoria: {
        tab: 'Services & Studio',
        codigo: 'TPL-PRO-04',
        titulo: 'A4 Template · Consulting & Projects',
        subtitulo: '1-click convertible quotes, project milestones, and tax withholdings.',
        docTipo: 'PRO QUOTE',
        docFolio: '#QTE-0174',
        cliente: 'Pacific Industrial Group',
        detalle1: 'System architecture and workflow automation',
        detalle2: 'Annual licensing and team onboarding',
        total: '$2,350.00',
        cobrado: '$32,900.00',
        pendiente: '$4,500.00',
        docsMes: '39'
      }
    }
  }
};

export default function SplashPage() {
  const [lang, setLang] = useState(() => localStorage.getItem('gi_lang') || 'en');
  const [plantillaActiva, setPlantillaActiva] = useState('automotriz');
  const [imgFallback, setImgFallback] = useState(false);

  const cambiarIdioma = (nuevoLang) => {
    setLang(nuevoLang);
    localStorage.setItem('gi_lang', nuevoLang);
  };

  const t = TEXTOS[lang] || TEXTOS.es;
  const demo = t.plantillas[plantillaActiva];

  const iconosCap = [
    <IconFileCheck />,
    <IconLayout size={18} />,
    <IconPackage size={18} />,
    <IconUsers size={18} />,
    <IconChart size={18} />,
    <IconBriefcase size={18} />
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', overflowX: 'hidden' }}>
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
        .gi-splash-steps,
        .gi-splash-features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }
        .gi-mascot-peek {
          position: absolute;
          right: -28px;
          top: 44px;
          width: 112px;
          z-index: 4;
          pointer-events: none;
          filter: drop-shadow(0 10px 16px rgba(0, 0, 0, 0.38));
          transition: transform 0.25s ease;
        }
        .gi-console-wrap:hover .gi-mascot-peek {
          transform: translateX(-4px) rotate(-2deg);
        }
        @media (max-width: 980px) {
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
          .gi-mascot-peek {
            right: -10px;
            top: 38px;
            width: 88px;
          }
        }
      `}</style>

      {/* BARRA SUPERIOR */}
      <header className="gi-splash-nav">
        <div
          style={{
            maxWidth: '1160px',
            margin: '0 auto',
            padding: '0.85rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem'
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
          <nav className="gi-splash-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1.6rem' }}>
            <a href="#plantillas" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
              {t.navPlantillas}
            </a>
            <a href="#flujo" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
              {t.navFlujo}
            </a>
            <a href="#capacidades" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
              {t.navHerramientas}
            </a>
          </nav>

          {/* SELECTOR DE IDIOMA + ACCIONES */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="gi-switcher" style={{ padding: '0.2rem' }} aria-label="Language switcher">
              <button
                type="button"
                onClick={() => cambiarIdioma('es')}
                className={`gi-switch-pill ${lang === 'es' ? 'active' : ''}`}
                style={{ padding: '0.3rem 0.55rem', fontSize: '0.74rem', fontFamily: 'var(--font-mono)' }}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => cambiarIdioma('en')}
                className={`gi-switch-pill ${lang === 'en' ? 'active' : ''}`}
                style={{ padding: '0.3rem 0.55rem', fontSize: '0.74rem', fontFamily: 'var(--font-mono)' }}
              >
                EN
              </button>
            </div>

            <Link
              to="/login"
              style={{
                padding: '0.55rem 0.9rem',
                borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-surface)',
                color: 'var(--text-main)',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.86rem'
              }}
            >
              {t.btnLogin}
            </Link>
            <Link
              to="/registro"
              className="gi-btn-primary"
              style={{
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.58rem 1rem',
                fontSize: '0.86rem'
              }}
            >
              <span>{t.btnRegistro}</span>
              <IconArrowRight />
            </Link>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL */}
      <main style={{ flex: 1 }}>
        <div style={{ maxWidth: '1160px', margin: '0 auto', padding: '0 1.25rem' }}>
          {/* HERO + CONSOLA DERECHA CON MASCOTA */}
          <section id="plantillas" className="gi-splash-hero">
            {/* COLUMNA IZQUIERDA */}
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
                <span>{t.badgeHero}</span>
              </div>

              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2.1rem, 4.1vw, 3.15rem)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.03em',
                  color: 'var(--text-main)',
                  margin: '0 0 1.1rem 0'
                }}
              >
                {t.tituloPre}
                <span style={{ color: 'var(--accent)' }}>{t.tituloAccent}</span>.
              </h1>

              <p
                style={{
                  fontSize: '1.03rem',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                  margin: '0 0 1.75rem 0',
                  maxWidth: '540px'
                }}
              >
                {t.subtitulo}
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
                    fontSize: '0.98rem'
                  }}
                >
                  <span>{t.ctaPrimario}</span>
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
                  <span>{t.ctaSecundario}</span>
                </Link>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.2rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <IconCheck size={15} />
                  <span>{t.check1}</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <IconCheck size={15} />
                  <span>{t.check2}</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <IconCheck size={15} />
                  <span>{t.check3}</span>
                </span>
              </div>
            </div>

            {/* COLUMNA DERECHA: CONSOLA OSCURA + ROBOT RETRO ASOMÁNDOSE */}
            <div
              className="gi-console-wrap"
              style={{
                position: 'relative',
                background: 'var(--bg-rail)',
                color: 'var(--text-rail)',
                borderRadius: '16px',
                padding: '1.35rem',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: '0 22px 45px rgba(28, 33, 30, 0.18)'
              }}
            >
              {/* MASCOTA RETRO EN EL BORDE DERECHO */}
              {!imgFallback ? (
                <img
                  src="/robot-mascot.png"
                  alt="GrandInvoice Retro Mascot"
                  className="gi-mascot-peek"
                  onError={() => setImgFallback(true)}
                />
              ) : (
                <svg
                  className="gi-mascot-peek"
                  viewBox="0 0 120 150"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <line x1="65" y1="8" x2="65" y2="24" stroke="#c4512c" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="65" cy="7" r="5" fill="#c4512c" />
                  <rect x="34" y="24" width="62" height="44" rx="8" fill="#5c8a8a" stroke="#1c211e" strokeWidth="3" />
                  <circle cx="52" cy="44" r="9" fill="#f6c453" stroke="#1c211e" strokeWidth="2.5" />
                  <circle cx="78" cy="44" r="9" fill="#f6c453" stroke="#1c211e" strokeWidth="2.5" />
                  <rect x="49" y="57" width="32" height="6" rx="2" fill="#f4f3ee" stroke="#1c211e" strokeWidth="2" />
                  <rect x="28" y="74" width="74" height="58" rx="10" fill="#5c8a8a" stroke="#1c211e" strokeWidth="3" />
                  <circle cx="65" cy="102" r="15" fill="#f4f3ee" stroke="#c4512c" strokeWidth="3" />
                  <line x1="65" y1="102" x2="73" y2="94" stroke="#1c211e" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              )}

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
                    {t.consolaHeader} · {demo.codigo}
                  </span>
                </div>
              </div>

              {/* SELECTOR DE PLANTILLAS (CON MARGEN DERECHO PARA NO CHOCAR CON EL ROBOT) */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.15rem', paddingRight: '58px' }}>
                {Object.entries(t.plantillas).map(([clave, item]) => {
                  const activa = plantillaActiva === clave;
                  return (
                    <button
                      key={clave}
                      type="button"
                      onClick={() => setPlantillaActiva(clave)}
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

              {/* CABECERA DE LA PLANTILLA ACTIVA */}
              <div
                style={{
                  background: 'var(--bg-rail-card)',
                  borderRadius: '10px',
                  padding: '0.95rem 1rem',
                  paddingRight: '64px',
                  marginBottom: '1rem',
                  border: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.03rem', color: '#f8fafc', marginBottom: '0.2rem' }}>
                  {demo.titulo}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-rail-muted)' }}>
                  {demo.subtitulo}
                </div>
              </div>

              {/* KPIs EN VIVO */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem', marginBottom: '1rem' }}>
                <div style={{ background: 'rgba(0,0,0,0.22)', padding: '0.7rem', borderRadius: '8px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-rail-muted)' }}>{t.kpiCobrado}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.98rem', color: '#4ade80', marginTop: '0.15rem' }}>
                    {demo.cobrado}
                  </div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.22)', padding: '0.7rem', borderRadius: '8px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-rail-muted)' }}>{t.kpiPendiente}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.98rem', color: '#fbbf24', marginTop: '0.15rem' }}>
                    {demo.pendiente}
                  </div>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.22)', padding: '0.7rem', borderRadius: '8px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--text-rail-muted)' }}>{t.kpiDocs}</div>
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
                    {t.totalDoc}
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
                {t.flujoTag}
              </div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.8rem', letterSpacing: '-0.02em' }}>
                {t.flujoTitulo}
              </h2>
            </div>

            <div className="gi-splash-steps">
              {t.pasos.map((item, idx) => (
                <div
                  key={item.num}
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
                      {item.num}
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
                {t.capTag}
              </div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.8rem', letterSpacing: '-0.02em' }}>
                {t.capTitulo}
              </h2>
            </div>

            <div className="gi-splash-features">
              {t.capacidades.map((feat, i) => (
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
                    {iconosCap[i]}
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

          {/* BANNER FINAL */}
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
                  {t.bannerTitulo}
                </h2>
                <p style={{ margin: 0, color: 'var(--text-rail-muted)', fontSize: '0.94rem' }}>
                  {t.bannerDesc}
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
                  <span>{t.bannerBtn}</span>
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
            {t.footerBrand}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
            © {new Date().getFullYear()} {t.footerRights}
          </span>
        </div>
      </footer>
    </div>
  );
}