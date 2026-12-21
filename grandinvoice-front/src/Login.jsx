import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { IconMail, IconAlert } from './Iconos';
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

const IconLock = () => (
  <svg {...sProps(16)}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const IconEye = () => (
  <svg {...sProps(16)}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconEyeOff = () => (
  <svg {...sProps(16)}>
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" x2="22" y1="2" y2="22" />
  </svg>
);

const IconArrowRight = () => (
  <svg {...sProps(16)}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPass, setMostrarPass] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [cabinaDemo, setCabinaDemo] = useState('automotriz');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const response = await fetch('http://localhost:5000/api/usuarios/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();

      if (response.ok && data.status === 'success') {
        localStorage.setItem('token', data.token);
        if (data.usuario) {
          localStorage.setItem('usuario', JSON.stringify(data.usuario));
        }
        navigate('/', { replace: true });
      } else {
        setError(data.message || 'Credenciales incorrectas. Verifica tu correo y contraseña.');
      }
    } catch (err) {
      console.error(err);
      setError('No se pudo conectar con el servidor. Verifica que el backend esté activo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem'
      }}
    >
      <style>{`
        .gi-auth-frame {
          width: 100%;
          max-width: 920px;
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          background: var(--bg-surface);
          border: 1px solid var(--border-strong);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 45px rgba(28, 33, 30, 0.12);
        }
        @media (max-width: 820px) {
          .gi-auth-frame {
            grid-template-columns: 1fr;
            max-width: 460px;
          }
          .gi-auth-showcase {
            display: none !important;
          }
        }
      `}</style>

      <div className="gi-auth-frame">
        {/* PANEL IZQUIERDO: PLACA DE IDENTIDAD E INSTRUMENTACIÓN */}
        <div
          className="gi-auth-showcase"
          style={{
            background: 'var(--bg-rail)',
            color: 'var(--text-rail)',
            padding: '2.5rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRight: '1px solid rgba(255,255,255,0.08)'
          }}
        >
          <div>
            <div className="gi-brand-plate" style={{ marginBottom: '2rem' }}>
              <div className="gi-brand-title">
                <span>GrandInvoice</span>
                <span className="gi-led" title="Motor en línea" />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-rail-muted)', marginTop: '0.35rem', letterSpacing: '0.06em' }}>
                ESTACIÓN DE FACTURACIÓN Y CONTROL
              </div>
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.75rem',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                margin: '0 0 0.85rem 0',
                color: '#f5f4ef'
              }}
            >
              Tu operación comercial, adaptada a la medida de tu industria.
            </h2>

            <p style={{ color: 'var(--text-rail-muted)', fontSize: '0.9rem', lineHeight: 1.55, margin: 0 }}>
              Emite facturas, cotizaciones, recibos y guías de entrega desde un entorno diseñado para talleres, comercios, estudios e industria.
            </p>
          </div>

          {/* DEMO TÁCTIL DE INSTRUMENTOS POR RUBRO */}
          <div
            style={{
              background: 'var(--bg-rail-card)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '1.1rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: 'var(--text-rail-muted)', letterSpacing: '0.08em' }}>
                CABINAS DISPONIBLES
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[
                  { id: 'automotriz', label: 'AUTO' },
                  { id: 'industrial', label: 'IND' },
                  { id: 'general', label: 'COM' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCabinaDemo(tab.id)}
                    style={{
                      border: 'none',
                      borderRadius: '5px',
                      padding: '0.25rem 0.5rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: cabinaDemo === tab.id ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                      color: cabinaDemo === tab.id ? '#fff' : 'var(--text-rail-muted)'
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div
                style={{
                  width: '54px',
                  height: '40px',
                  borderRadius: '8px',
                  background: 'rgba(0,0,0,0.28)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                {cabinaDemo === 'automotriz' && (
                  <svg width="42" height="28" viewBox="0 0 46 32" fill="none">
                    <path d="M5 27 A18 18 0 0 1 41 27" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M5 27 A18 18 0 0 1 34 12" stroke="#d97706" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1="23" y1="27" x2="35" y2="14" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
                    <circle cx="23" cy="27" r="3" fill="#d97706" />
                  </svg>
                )}
                {cabinaDemo === 'industrial' && (
                  <svg width="42" height="28" viewBox="0 0 46 32" fill="none">
                    <rect x="4" y="5" width="38" height="22" rx="4" stroke="#60a5fa" strokeWidth="2" />
                    <line x1="4" y1="16" x2="42" y2="16" stroke="#475569" strokeWidth="1" strokeDasharray="3 2" />
                    <line x1="23" y1="5" x2="23" y2="27" stroke="#475569" strokeWidth="1" strokeDasharray="3 2" />
                    <circle cx="30" cy="16" r="4" fill="#d97706" />
                  </svg>
                )}
                {cabinaDemo === 'general' && (
                  <svg width="42" height="28" viewBox="0 0 46 32" fill="none">
                    <rect x="8" y="18" width="30" height="8" rx="3" fill="#4ade80" />
                    <path d="M17 18 V11 C17 8 29 8 29 11 V18" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
              </div>

              <div style={{ fontSize: '0.8rem', lineHeight: 1.35 }}>
                <strong style={{ display: 'block', color: '#f8fafc' }}>
                  {cabinaDemo === 'automotriz' && 'Consola Taller & Flotas'}
                  {cabinaDemo === 'industrial' && 'Estación Técnica & Planta'}
                  {cabinaDemo === 'general' && 'Mostrador Comercial & Estudio'}
                </strong>
                <span style={{ color: 'var(--text-rail-muted)' }}>
                  {cabinaDemo === 'automotriz' && 'Órdenes, placa/VIN, repuestos y mano de obra.'}
                  {cabinaDemo === 'industrial' && 'Proyectos B2B, equipos y actas de entrega.'}
                  {cabinaDemo === 'general' && 'Catálogo ágil, recibos y comprobantes A4.'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* PANEL DERECHO: FORMULARIO DE INGRESO */}
        <div style={{ padding: '2.5rem 2.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: '1.75rem' }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--accent)',
                marginBottom: '0.4rem'
              }}
            >
              Acceso al Sistema
            </div>
            <h1 style={{ margin: '0 0 0.35rem 0', fontFamily: 'var(--font-display)', fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
              Iniciar Sesión
            </h1>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Ingresa tus credenciales para abrir tu consola operativa.
            </p>
          </div>

          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                background: '#fef2f2',
                border: '1px solid #fca5a5',
                color: '#991b1b',
                padding: '0.75rem 0.9rem',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                marginBottom: '1.25rem'
              }}
            >
              <IconAlert size={17} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  marginBottom: '0.4rem'
                }}
              >
                Correo Electrónico
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', display: 'flex' }}>
                  <IconMail size={16} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@tuempresa.com"
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.85rem 0.75rem 2.5rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface-alt)',
                    color: 'var(--text-main)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  marginBottom: '0.4rem'
                }}
              >
                Contraseña
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', display: 'flex' }}>
                  <IconLock />
                </span>
                <input
                  type={mostrarPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem 2.6rem 0.75rem 2.5rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface-alt)',
                    color: 'var(--text-main)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.95rem',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setMostrarPass(!mostrarPass)}
                  aria-label="Mostrar u ocultar contraseña"
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    padding: '4px'
                  }}
                >
                  {mostrarPass ? <IconEyeOff /> : <IconEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="gi-btn-primary"
              style={{
                width: '100%',
                padding: '0.85rem',
                fontSize: '0.98rem',
                marginTop: '0.35rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
            >
              <span>{cargando ? 'Verificando acceso...' : 'Entrar a la Consola'}</span>
              {!cargando && <IconArrowRight />}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.65rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border-color)',
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-muted)'
            }}
          >
            ¿Aún no tienes espacio de trabajo?{' '}
            <Link
              to="/registro"
              style={{
                color: 'var(--accent)',
                fontWeight: 700,
                textDecoration: 'none'
              }}
            >
              Crear cuenta nueva
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}