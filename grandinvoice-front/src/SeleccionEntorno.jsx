import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconCar,
  IconWrench,
  IconUtensils,
  IconCroissant,
  IconShoppingBag,
  IconFactory,
  IconCpu,
  IconHeartPulse,
  IconGraduationCap,
  IconMusic,
  IconBriefcase,
  IconCheck,
  IconPlus
} from './Iconos';

export const ENTORNOS_CATALOGO = [
  {
    id: 'automotive_workshop',
    tema: 'automotriz',
    tituloSuperior: 'AUTOMOTIVE',
    tituloInferior: 'WORKSHOP',
    nombreEs: 'Taller Mecánico & Automotriz',
    descripcion: 'Órdenes de servicio, repuestos, mano de obra y control de flotas.',
    fondoCard: 'linear-gradient(135deg, #f4f5f7 0%, #dfe3e8 100%)',
    colorTexto: '#181b20',
    colorAcento: '#c2410c',
    Icono: IconWrench
  },
  {
    id: 'vehicles_mobility',
    tema: 'automotriz',
    tituloSuperior: 'VEHICLES',
    tituloInferior: 'MOBILITY & FLEETS',
    nombreEs: 'Vehículos, Concesionarios & Rentas',
    descripcion: 'Gestión de unidades, alquileres, cotizaciones y contratos.',
    fondoCard: 'linear-gradient(135deg, #eceef1 0%, #d5dae2 100%)',
    colorTexto: '#111827',
    colorAcento: '#b91c1c',
    Icono: IconCar
  },
  {
    id: 'food_restaurant',
    tema: 'general',
    tituloSuperior: 'FOOD',
    tituloInferior: 'Restaurant & Bistro',
    nombreEs: 'Gastronomía & Restaurantes',
    descripcion: 'Facturación ágil de consumo, eventos, catering y proveedores.',
    fondoCard: 'linear-gradient(135deg, #faf6ee 0%, #efe4cf 100%)',
    colorTexto: '#292118',
    colorAcento: '#b45309',
    Icono: IconUtensils
  },
  {
    id: 'bakery_artisan',
    tema: 'general',
    tituloSuperior: 'BAKERY',
    tituloInferior: 'Artisan & Pastry',
    nombreEs: 'Panadería, Pastelería & Café',
    descripcion: 'Pedidos por lote, despacho diario, recibos y clientes frecuentes.',
    fondoCard: 'linear-gradient(135deg, #f7efe2 0%, #ead8be 100%)',
    colorTexto: '#452715',
    colorAcento: '#9a3412',
    Icono: IconCroissant
  },
  {
    id: 'groceries_retail',
    tema: 'general',
    tituloSuperior: 'GROCERIES',
    tituloInferior: 'Retail & Market',
    nombreEs: 'Comercio, Tiendas & Minimarket',
    descripcion: 'Inventario rápido, guías de entrega, ventas y notas de crédito.',
    fondoCard: 'linear-gradient(135deg, #f2f6f0 0%, #dce7d8 100%)',
    colorTexto: '#1b2e1e',
    colorAcento: '#2d5a4c',
    Icono: IconShoppingBag
  },
  {
    id: 'industrial_engineering',
    tema: 'industrial',
    tituloSuperior: 'INDUSTRIAL',
    tituloInferior: 'ENGINEERING & PLANT',
    nombreEs: 'Industria, Maquinaria & Planta',
    descripcion: 'Equipos, codificación, repuestos técnicos y proyectos B2B.',
    fondoCard: 'linear-gradient(135deg, #edf2f7 0%, #d5e0ec 100%)',
    colorTexto: '#14202e',
    colorAcento: '#1d4e89',
    Icono: IconFactory
  },
  {
    id: 'repair_service',
    tema: 'industrial',
    tituloSuperior: 'REPAIR',
    tituloInferior: 'TECHNICAL SERVICE',
    nombreEs: 'Servicio Técnico & Electrónica',
    descripcion: 'Diagnósticos, presupuestos convertibles a factura y garantías.',
    fondoCard: 'linear-gradient(135deg, #f4f1ea 0%, #e3ddd0 100%)',
    colorTexto: '#2c2520',
    colorAcento: '#9c5221',
    Icono: IconCpu
  },
  {
    id: 'healthcare_fitness',
    tema: 'general',
    tituloSuperior: 'HEALTHCARE',
    tituloInferior: 'GYM & FITNESS',
    nombreEs: 'Salud, Gimnasios & Bienestar',
    descripcion: 'Planes mensuales, consultas, recibos recurrentes y seguimiento.',
    fondoCard: 'linear-gradient(135deg, #7f1d1d 0%, #450a0a 100%)',
    colorTexto: '#ffffff',
    colorAcento: '#fca5a5',
    Icono: IconHeartPulse
  },
  {
    id: 'school_academy',
    tema: 'industrial',
    tituloSuperior: 'SCHOOL',
    tituloInferior: 'ACADEMY & TRAINING',
    nombreEs: 'Educación, Colegios & Academias',
    descripcion: 'Matrículas, pensiones, cursos especializados y certificados.',
    fondoCard: 'linear-gradient(135deg, #273036 0%, #1b2226 100%)',
    colorTexto: '#f8fafc',
    colorAcento: '#eab308',
    Icono: IconGraduationCap
  },
  {
    id: 'music_studio',
    tema: 'automotriz',
    tituloSuperior: 'MUSIC',
    tituloInferior: 'STUDIO & PRODUCTION',
    nombreEs: 'Estudio de Audio, Música & Eventos',
    descripcion: 'Horas de estudio, alquiler de sonido, producción y contratos.',
    fondoCard: 'linear-gradient(135deg, #e7e5e0 0%, #cfccc4 100%)',
    colorTexto: '#18181b',
    colorAcento: '#b84a27',
    Icono: IconMusic
  },
  {
    id: 'general_consulting',
    tema: 'general',
    tituloSuperior: 'STUDIO',
    tituloInferior: 'CONSULTING & OFFICE',
    nombreEs: 'Servicios Profesionales & Oficina',
    descripcion: 'Honorarios, asesorías, desarrollo de software y gestión limpia.',
    fondoCard: 'linear-gradient(135deg, #f6f4ef 0%, #e5e0d5 100%)',
    colorTexto: '#1c211e',
    colorAcento: '#2d5a4c',
    Icono: IconBriefcase
  }
];

export default function SeleccionEntorno() {
  const navigate = useNavigate();
  const [guardando, setGuardando] = useState(false);
  const [creandoPropio, setCreandoPropio] = useState(false);
  const [nombrePersonalizado, setNombrePersonalizado] = useState('');
  const [temaPersonalizado, setTemaPersonalizado] = useState('general');

  const usuarioActual = (() => {
    try {
      return JSON.parse(localStorage.getItem('usuario') || '{}');
    } catch {
      return {};
    }
  })();

  const aplicarEntorno = async (entornoId, temaVisual, etiquetaVisible) => {
    setGuardando(true);
    try {
      localStorage.setItem('gi_escenario_preview', temaVisual);
      localStorage.setItem('gi_entorno_id', entornoId);
      localStorage.setItem('gi_entorno_nombre', etiquetaVisible);

      const actualizado = { ...usuarioActual, tipo_empresa: entornoId };
      localStorage.setItem('usuario', JSON.stringify(actualizado));

      const token = localStorage.getItem('token');
      if (token) {
        await fetch('http://localhost:5000/api/usuarios/perfil', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ tipo_empresa: entornoId })
        });
      }

      navigate('/');
    } catch (error) {
      console.error('Error guardando entorno:', error);
      navigate('/');
    } finally {
      setGuardando(false);
    }
  };

  const handleCrearPropio = (e) => {
    e.preventDefault();
    if (!nombrePersonalizado.trim()) return;
    aplicarEntorno(nombrePersonalizado.trim(), temaPersonalizado, nombrePersonalizado.trim());
  };

  return (
    <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
      {/* ENCABEZADO DEL PASO 3 */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div
          style={{
            display: 'inline-block',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--accent)',
            background: 'var(--accent-soft)',
            padding: '0.3rem 0.7rem',
            borderRadius: '6px',
            marginBottom: '0.6rem'
          }}
        >
          Paso 3 · Configuración de Ecosistema
        </div>
        <h1
          style={{
            margin: '0 0 0.4rem 0',
            fontFamily: 'var(--font-display)',
            fontSize: '1.9rem',
            letterSpacing: '-0.02em'
          }}
        >
          Escoge o crea tu entorno de trabajo
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)', maxWidth: '680px' }}>
          Selecciona la industria que mejor representa tu negocio. La consola adaptará sus indicadores, vocabulario y herramientas automáticamente.
        </p>
      </div>

      {/* GRID DE TARJETAS EDITORIALES */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
          gap: '1.15rem',
          marginBottom: '2rem'
        }}
      >
        {ENTORNOS_CATALOGO.map((item) => {
          const IconoComp = item.Icono;
          const seleccionado = usuarioActual.tipo_empresa === item.id;

          return (
            <button
              key={item.id}
              type="button"
              disabled={guardando}
              onClick={() => aplicarEntorno(item.id, item.tema, item.nombreEs)}
              style={{
                position: 'relative',
                textAlign: 'left',
                background: item.fondoCard,
                color: item.colorTexto,
                border: seleccionado ? `3px solid var(--accent)` : '1px solid var(--border-strong)',
                borderRadius: '14px',
                padding: '1.35rem',
                cursor: 'pointer',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-tactile)',
                transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '185px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {/* MARCA DE AGUA GEOMÉTRICA DE FONDO */}
              <div
                style={{
                  position: 'absolute',
                  right: '-12px',
                  bottom: '-14px',
                  opacity: 0.11,
                  color: item.colorAcento,
                  transform: 'rotate(-10deg)',
                  pointerEvents: 'none'
                }}
              >
                <IconoComp size={115} />
              </div>

              {/* FILA SUPERIOR: EMBLEMA + BADGE ACTIVO */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: item.colorAcento,
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.18)'
                  }}
                >
                  <IconoComp size={20} />
                </div>

                {seleccionado && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      background: 'var(--accent)',
                      color: '#fff',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '0.25rem 0.6rem',
                      borderRadius: '999px'
                    }}
                  >
                    <IconCheck size={13} /> ACTIVO
                  </span>
                )}
              </div>

              {/* TIPOGRAFÍA EDITORIAL TIPO PÓSTER */}
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: '1.55rem',
                    lineHeight: 0.95,
                    letterSpacing: '-0.03em',
                    textTransform: 'uppercase'
                  }}
                >
                  {item.tituloSuperior}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: item.colorAcento,
                    letterSpacing: '0.04em',
                    marginTop: '0.2rem',
                    marginBottom: '0.65rem'
                  }}
                >
                  {item.tituloInferior}
                </div>
                <div style={{ fontSize: '0.82rem', opacity: 0.85, lineHeight: 1.35, maxWidth: '88%' }}>
                  {item.descripcion}
                </div>
              </div>
            </button>
          );
        })}

        {/* TARJETA PARA CREAR ENTORNO A MEDIDA */}
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '2px dashed var(--border-strong)',
            borderRadius: '14px',
            padding: '1.35rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            minHeight: '185px'
          }}
        >
          {!creandoPropio ? (
            <button
              type="button"
              onClick={() => setCreandoPropio(true)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-main)',
                cursor: 'pointer',
                textAlign: 'left',
                padding: 0
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '0.85rem',
                  color: 'var(--accent)'
                }}
              >
                <IconPlus size={20} />
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.3rem' }}>
                Crear entorno a medida
              </div>
              <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                Define el nombre exacto de tu giro de negocio y elige su atmósfera visual.
              </div>
            </button>
          ) : (
            <form onSubmit={handleCrearPropio} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>
                Nuevo Entorno Personalizado
              </div>
              <input
                type="text"
                placeholder="Ej: Clínica Veterinaria, Logística..."
                value={nombrePersonalizado}
                onChange={(e) => setNombrePersonalizado(e.target.value)}
                required
                style={{
                  padding: '0.55rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-surface-alt)',
                  color: 'var(--text-main)',
                  fontSize: '0.88rem'
                }}
              />
              <select
                value={temaPersonalizado}
                onChange={(e) => setTemaPersonalizado(e.target.value)}
                style={{
                  padding: '0.55rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-surface-alt)',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem'
                }}
              >
                <option value="general">Atmósfera Comercial (Marfil & Salvia)</option>
                <option value="automotriz">Atmósfera Taller (Acero & Naranja)</option>
                <option value="industrial">Atmósfera Técnica (Plano & Azul)</option>
              </select>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
                <button type="submit" className="gi-btn-primary" style={{ flex: 1, padding: '0.5rem' }}>
                  Activar
                </button>
                <button
                  type="button"
                  onClick={() => setCreandoPropio(false)}
                  style={{
                    background: 'var(--bg-surface-alt)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '8px',
                    padding: '0.5rem 0.75rem',
                    cursor: 'pointer'
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}