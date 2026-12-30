import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { IconMail, IconBriefcase, IconAlert, IconCheck } from '../Iconos';
import '../theme.css';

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

const IconKey = () => (
  <svg {...sProps(14)}>
    <circle cx="7.5" cy="15.5" r="5.5" />
    <path d="m21 2-9.6 9.6" />
    <path d="m15.5 7.5 3 3L22 7l-3-3" />
  </svg>
);

const IconArrowRight = () => (
  <svg {...sProps(16)}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const REG_TXT = {
  es: {
    subMarca: 'ACTIVACIÓN INMEDIATA',
    panelTitulo: 'Tu consola de facturación e inventario lista en segundos',
    pasos: [
      { num: '01', titulo: 'Crea tu cuenta empresarial', desc: 'Registra el nombre comercial de tu negocio.' },
      { num: '02', titulo: 'Sube tu logotipo y catálogo', desc: 'Personaliza tu hoja A4 y carga tus productos.' },
      { num: '03', titulo: 'Emite comprobantes al instante', desc: 'Facturas, cotizaciones, recibos y reportes CSV.' }
    ],
    sinTarjeta: 'Sin tarjetas requeridas para iniciar',
    badge: 'Registro de Cuenta',
    titulo: 'Crear Espacio de Trabajo',
    desc: 'Completa tus datos para entrar directo a tu panel operativo.',
    labelEmpresa: 'Nombre de tu Empresa o Negocio',
    phEmpresa: 'Ej. Distribuidora Comercial S.A.',
    labelEmail: 'Correo Electrónico',
    phEmail: 'contacto@tuempresa.com',
    labelPass: 'Contraseña',
    phPass: 'Mínimo 8 caracteres',
    btnGenPass: 'Generar clave segura',
    btnSubmit: 'Crear Cuenta y Entrar',
    btnLoading: 'Creando espacio...',
    yaCuenta: '¿Ya tienes una cuenta registrada?',
    irLogin: 'Iniciar sesión'
  },
  en: {
    subMarca: 'INSTANT ACTIVATION',
    panelTitulo: 'Your billing and inventory console ready in seconds',
    pasos: [
      { num: '01', titulo: 'Create your business account', desc: 'Register your company commercial name.' },
      { num: '02', titulo: 'Upload your logo & catalog', desc: 'Customize your A4 sheet and add your items.' },
      { num: '03', titulo: 'Issue documents immediately', desc: 'Invoices, quotes, receipts, and CSV reports.' }
    ],
    sinTarjeta: 'No credit card required to get started',
    badge: 'Account Registration',
    titulo: 'Create Workspace',
    desc: 'Fill in your details to jump straight into your dashboard.',
    labelEmpresa: 'Company or Business Name',
    phEmpresa: 'e.g. Apex Commercial Supply',
    labelEmail: 'Email Address',
    phEmail: 'billing@yourcompany.com',
    labelPass: 'Password',
    phPass: 'Minimum 8 characters',
    btnGenPass: 'Generate strong password',
    btnSubmit: 'Create Account & Enter',
    btnLoading: 'Creating workspace...',
    yaCuenta: 'Already have an account?',
    irLogin: 'Sign in'
  }
};

export default function Registro({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [lang, setLang] = useState(() => localStorage.getItem('gi_lang') || 'en');
  const [formData, setFormData] = useState({
    nombre_empresa: '',
    email: '',
    password: '',
    tipo_empresa: 'general'
  });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const t = REG_TXT[lang] || REG_TXT.es;

  const cambiarIdioma = (nuevo) => {
    setLang(nuevo);
    localStorage.setItem('gi_lang', nuevo);
  };

  const generarPasswordSegura = () => {
    const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
    let nuevaPass = '';
    for (let i = 0; i < 14; i++) {
      nuevaPass += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    setFormData((prev) => ({ ...prev, password: nuevaPass }));
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const response = await fetch('http://localhost:5000/api/usuarios/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_empresa: formData.nombre_empresa.trim(),
          nombre: formData.nombre_empresa.trim(),
          email: formData.email.trim(),
          password: formData.password,
          tipo_empresa: 'general'
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || (data.status && data.status !== 'success')) {
        throw new Error(data.message || data.mensaje || `Error ${response.status}`);
      }

      if (data.token) {
        localStorage.setItem('token', data.token);
      }

      const usuarioFinal = data.usuario || {
        nombre_empresa: formData.nombre_empresa.trim(),
        email: formData.email.trim(),
        tipo_empresa: 'general'
      };
      localStorage.setItem('usuario', JSON.stringify(usuarioFinal));

      if (onLoginSuccess) {
        onLoginSuccess(usuarioFinal);
      } else if (data.token) {
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'No se pudo conectar con el servidor');
    } finally {
      setCargando(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.75rem 0.85rem 0.75rem 2.5rem',
    borderRadius: '8px',
    border: '1px solid var(--border-strong)',
    background: 'var(--bg-surface-alt)',
    color: 'var(--text-main)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.95rem',
    outline: 'none'
  };

  const labelStyle = {
    display: 'block',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.72rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    marginBottom: '0.4rem'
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
        .gi-reg-frame {
          width: 100%;
          max-width: 920px;
          display: grid;
          grid-template-columns: 0.95fr 1.1fr;
          background: var(--bg-surface);
          border: 1px solid var(--border-strong);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 45px rgba(28, 33, 30, 0.12);
        }
        @media (max-width: 820px) {
          .gi-reg-frame {
            grid-template-columns: 1fr;
            max-width: 480px;
          }
          .gi-reg-steps {
            display: none !important;
          }
        }
      `}</style>

      <div className="gi-reg-frame">
        {/* PANEL IZQUIERDO */}
        <div
          className="gi-reg-steps"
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
                <span className="gi-led" />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-rail-muted)', marginTop: '0.35rem' }}>
                {t.subMarca}
              </div>
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.6rem',
                lineHeight: 1.18,
                letterSpacing: '-0.02em',
                margin: '0 0 1.5rem 0',
                color: '#f5f4ef'
              }}
            >
              {t.panelTitulo}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {t.pasos.map((paso, idx) => (
                <div
                  key={paso.num}
                  style={{
                    display: 'flex',
                    gap: '0.85rem',
                    alignItems: 'flex-start',
                    padding: '0.8rem',
                    borderRadius: '10px',
                    background: idx === 0 ? 'var(--bg-rail-card)' : 'transparent',
                    border: idx === 0 ? '1px solid rgba(255,255,255,0.14)' : '1px solid transparent'
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '0.25rem 0.45rem',
                      borderRadius: '6px',
                      background: idx === 0 ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
                      color: idx === 0 ? '#fff' : 'var(--text-rail-muted)'
                    }}
                  >
                    {paso.num}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: idx === 0 ? '#fff' : 'var(--text-rail)' }}>
                      {paso.titulo}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-rail-muted)', marginTop: '0.2rem' }}>
                      {paso.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-rail-muted)' }}>
            <IconCheck size={15} />
            <span>{t.sinTarjeta}</span>
          </div>
        </div>

        {/* PANEL DERECHO */}
        <div style={{ padding: '2.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div
              style={{
                display: 'inline-block',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--accent)',
                background: 'var(--accent-soft)',
                padding: '0.25rem 0.6rem',
                borderRadius: '6px'
              }}
            >
              {t.badge}
            </div>

            <div className="gi-switcher" style={{ padding: '0.18rem' }}>
              <button
                type="button"
                onClick={() => cambiarIdioma('es')}
                className={`gi-switch-pill ${lang === 'es' ? 'active' : ''}`}
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem', fontFamily: 'var(--font-mono)' }}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => cambiarIdioma('en')}
                className={`gi-switch-pill ${lang === 'en' ? 'active' : ''}`}
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.72rem', fontFamily: 'var(--font-mono)' }}
              >
                EN
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <h1 style={{ margin: '0 0 0.35rem 0', fontFamily: 'var(--font-display)', fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
              {t.titulo}
            </h1>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {t.desc}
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

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label style={labelStyle}>{t.labelEmpresa}</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', display: 'flex' }}>
                  <IconBriefcase size={16} />
                </span>
                <input
                  type="text"
                  name="nombre_empresa"
                  placeholder={t.phEmpresa}
                  value={formData.nombre_empresa}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>{t.labelEmail}</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', display: 'flex' }}>
                  <IconMail size={16} />
                </span>
                <input
                  type="email"
                  name="email"
                  placeholder={t.phEmail}
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <label style={{ ...labelStyle, marginBottom: 0 }}>{t.labelPass}</label>
                <button
                  type="button"
                  onClick={generarPasswordSegura}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--secondary)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    fontWeight: 700
                  }}
                >
                  <IconKey />
                  <span>{t.btnGenPass}</span>
                </button>
              </div>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: '0.85rem', color: 'var(--text-muted)', display: 'flex' }}>
                  <IconLock />
                </span>
                <input
                  type="text"
                  name="password"
                  placeholder={t.phPass}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  style={{ ...inputStyle, fontFamily: 'var(--font-mono)' }}
                />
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
              <span>{cargando ? t.btnLoading : t.btnSubmit}</span>
              {!cargando && <IconArrowRight />}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.15rem',
              borderTop: '1px solid var(--border-color)',
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-muted)'
            }}
          >
            {t.yaCuenta}{' '}
            <Link
              to="/login"
              style={{
                color: 'var(--accent)',
                fontWeight: 700,
                textDecoration: 'none'
              }}
            >
              {t.irLogin}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}