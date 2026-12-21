import { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  IconLayout,
  IconUsers,
  IconPackage,
  IconChart,
  IconAlert,
  IconPlus,
  IconTrash,
  IconCheck
} from './Iconos';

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

const IconArrowUp = () => (
  <svg {...sProps(15)}>
    <path d="m18 15-6-6-6 6" />
  </svg>
);

const IconArrowDown = () => (
  <svg {...sProps(15)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const IconGrip = () => (
  <svg {...sProps(16)}>
    <circle cx="9" cy="6" r="1" />
    <circle cx="9" cy="12" r="1" />
    <circle cx="9" cy="18" r="1" />
    <circle cx="15" cy="6" r="1" />
    <circle cx="15" cy="12" r="1" />
    <circle cx="15" cy="18" r="1" />
  </svg>
);

const IconSave = () => (
  <svg {...sProps(16)}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

const IconFileText = ({ size = 16 }) => (
  <svg {...sProps(size)}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M10 9H8" />
    <path d="M16 13H8" />
    <path d="M16 17H8" />
  </svg>
);

const IconPenTool = ({ size = 16 }) => (
  <svg {...sProps(size)}>
    <path d="M12 19l7-7 3 3-7 7-3-3z" />
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="M2 2l7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </svg>
);

const IconEye = () => (
  <svg {...sProps(16)}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconSliders = () => (
  <svg {...sProps(16)}>
    <line x1="4" x2="20" y1="21" y2="21" />
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="3" y2="3" />
    <circle cx="14" cy="3" r="2" />
    <circle cx="8" cy="12" r="2" />
    <circle cx="16" cy="21" r="2" />
  </svg>
);

const IconImage = () => (
  <svg {...sProps(16)}>
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </svg>
);

const ECOSISTEMAS = {
  automotive_workshop: {
    etiqueta: 'Taller Mecánico y Automotriz',
    bloques: [
      { tipo: 'cabecera', titulo: 'Taller Mecánico y Automotriz' },
      { tipo: 'cliente', titulo: 'Datos del Propietario y Placa / VIN' },
      { tipo: 'texto', titulo: 'Diagnóstico Técnico y Mano de Obra' },
      { tipo: 'tabla', titulo: 'Lista de Repuestos e Insumos' },
      { tipo: 'totales', titulo: 'Subtotal, Impuestos y Total' },
      { tipo: 'terminos', titulo: 'Garantía del Servicio (km / días)' }
    ]
  },
  vehicles_mobility: {
    etiqueta: 'Logística, Flotas y Transporte',
    bloques: [
      { tipo: 'cabecera', titulo: 'Logo y Datos de la Flota' },
      { tipo: 'cliente', titulo: 'Remitente / Consignatario' },
      { tipo: 'texto', titulo: 'Ruta: Origen - Destino / Guía de Remisión' },
      { tipo: 'tabla', titulo: 'Detalle de Carga, Unidades y Fletes' },
      { tipo: 'totales', titulo: 'Subtotal y Total' },
      { tipo: 'terminos', titulo: 'Condiciones de Carga y Seguro' }
    ]
  },
  food_restaurant: {
    etiqueta: 'Gastronomía y Restaurantes',
    bloques: [
      { tipo: 'cabecera', titulo: 'Restaurante / Bistro (Cabecera)' },
      { tipo: 'cliente', titulo: 'Cliente / N° Mesa / Comanda' },
      { tipo: 'tabla', titulo: 'Consumos, Platos y Bebidas' },
      { tipo: 'totales', titulo: 'Subtotal + Impuestos / Servicio' },
      { tipo: 'terminos', titulo: 'Gracias por su preferencia' }
    ]
  },
  bakery_artisan: {
    etiqueta: 'Panadería y Pastelería',
    bloques: [
      { tipo: 'cabecera', titulo: 'Panadería y Pastelería Artesanal' },
      { tipo: 'cliente', titulo: 'Cliente y Fecha de Entrega' },
      { tipo: 'tabla', titulo: 'Detalle del Pedido / Unidades' },
      { tipo: 'totales', titulo: 'Total y Anticipo / Abono' },
      { tipo: 'terminos', titulo: 'Saldo pendiente contra entrega' }
    ]
  },
  groceries_retail: {
    etiqueta: 'Comercio y Tienda Retail',
    bloques: [
      { tipo: 'cabecera', titulo: 'Comercio / Punto de Venta' },
      { tipo: 'cliente', titulo: 'Datos del Cliente' },
      { tipo: 'tabla', titulo: 'Artículos / SKU / Cantidades' },
      { tipo: 'totales', titulo: 'Total Cobrado' },
      { tipo: 'terminos', titulo: 'Política de Cambios y Garantía' }
    ]
  },
  industrial_engineering: {
    etiqueta: 'Industria, Maquinaria y Planta',
    bloques: [
      { tipo: 'cabecera', titulo: 'División Industrial y Equipamiento' },
      { tipo: 'cliente', titulo: 'Empresa Cliente / Orden de Compra' },
      { tipo: 'texto', titulo: 'Especificaciones Técnicas del Proyecto' },
      { tipo: 'tabla', titulo: 'Equipos, Repuestos e Instalación' },
      { tipo: 'totales', titulo: 'Inversión Total e Impuestos' },
      { tipo: 'firma', titulo: 'Aprobación Técnica y Entrega' }
    ]
  },
  repair_service: {
    etiqueta: 'Servicio Técnico y Electrónica',
    bloques: [
      { tipo: 'cabecera', titulo: 'Centro de Servicio Técnico' },
      { tipo: 'cliente', titulo: 'Cliente / Orden de Ingreso' },
      { tipo: 'texto', titulo: 'Equipo, Serie y Falla Reportada' },
      { tipo: 'tabla', titulo: 'Diagnóstico, Repuestos y Reparación' },
      { tipo: 'totales', titulo: 'Total General' }
    ]
  },
  healthcare_fitness: {
    etiqueta: 'Salud, Gimnasios y Bienestar',
    bloques: [
      { tipo: 'cabecera', titulo: 'Centro de Salud / Bienestar / Gym' },
      { tipo: 'cliente', titulo: 'Socio / Paciente / N° Ficha' },
      { tipo: 'tabla', titulo: 'Membresía / Consulta / Tratamiento' },
      { tipo: 'totales', titulo: 'Subtotal y Total' },
      { tipo: 'terminos', titulo: 'Vigencia de Plan o Próxima Cita' }
    ]
  },
  school_academy: {
    etiqueta: 'Educación y Academias',
    bloques: [
      { tipo: 'cabecera', titulo: 'Institución / Academia' },
      { tipo: 'cliente', titulo: 'Alumno / Nivel / Programa' },
      { tipo: 'tabla', titulo: 'Matrícula, Pensión y Materiales' },
      { tipo: 'totales', titulo: 'Monto Total' },
      { tipo: 'firma', titulo: 'Sello y Firma de Colecturía' }
    ]
  },
  music_studio: {
    etiqueta: 'Estudio de Audio, Música y Eventos',
    bloques: [
      { tipo: 'cabecera', titulo: 'Producción Musical / Eventos' },
      { tipo: 'cliente', titulo: 'Contratante / Productora' },
      { tipo: 'texto', titulo: 'Datos del Evento, Lugar y Horario' },
      { tipo: 'tabla', titulo: 'Sesiones / Alquiler Equipos / Show' },
      { tipo: 'totales', titulo: 'Honorarios e Impuestos' }
    ]
  },
  general_consulting: {
    etiqueta: 'Consultoría y Servicios Profesionales',
    bloques: [
      { tipo: 'cabecera', titulo: 'Firma / Estudio Profesional' },
      { tipo: 'cliente', titulo: 'Cliente Corporativo' },
      { tipo: 'texto', titulo: 'Alcance del Proyecto / Hitos' },
      { tipo: 'tabla', titulo: 'Servicios y Entregables' },
      { tipo: 'totales', titulo: 'Honorarios Totales + Impuestos' }
    ]
  },
  libre: {
    etiqueta: 'Plantilla Estándar Abierta',
    bloques: [
      { tipo: 'cabecera', titulo: 'Logo y Cabecera de Empresa' },
      { tipo: 'cliente', titulo: 'Datos del Cliente' },
      { tipo: 'tabla', titulo: 'Detalle de Productos o Servicios' },
      { tipo: 'totales', titulo: 'Subtotal, Impuestos y Total' }
    ]
  }
};

const ETIQUETAS_TIPO_BLOQUE = {
  cabecera: 'Cabecera y Logo',
  cliente: 'Bloque Cliente',
  texto: 'Texto / Nota Técnica',
  tabla: 'Tabla de Ítems',
  totales: 'Totales e Impuestos',
  terminos: 'Términos y Condiciones',
  firma: 'Firma y Sello'
};

function iconoPorTipo(tipo) {
  switch (tipo) {
    case 'cabecera':
      return <IconLayout size={16} />;
    case 'cliente':
      return <IconUsers size={16} />;
    case 'tabla':
      return <IconPackage size={16} />;
    case 'totales':
      return <IconChart size={16} />;
    case 'terminos':
      return <IconAlert size={16} />;
    case 'firma':
      return <IconPenTool size={16} />;
    default:
      return <IconFileText size={16} />;
  }
}

function resolverClaveEcosistema(raw = '') {
  const v = String(raw || '').toLowerCase();
  if (ECOSISTEMAS[v]) return v;
  if (v.includes('mecan') || v.includes('auto') || v.includes('taller')) return 'automotive_workshop';
  if (v.includes('transp') || v.includes('vehic') || v.includes('flota')) return 'vehicles_mobility';
  if (v.includes('restaur') || v.includes('food') || v.includes('gastro')) return 'food_restaurant';
  if (v.includes('panad') || v.includes('baker')) return 'bakery_artisan';
  if (v.includes('retail') || v.includes('grocer') || v.includes('tienda')) return 'groceries_retail';
  if (v.includes('indus') || v.includes('maq')) return 'industrial_engineering';
  if (v.includes('tecn') || v.includes('repair')) return 'repair_service';
  if (v.includes('salud') || v.includes('gym') || v.includes('health')) return 'healthcare_fitness';
  if (v.includes('educ') || v.includes('school')) return 'school_academy';
  if (v.includes('music') || v.includes('event')) return 'music_studio';
  if (v.includes('consul') || v.includes('soft')) return 'general_consulting';
  return 'libre';
}

function BloqueSortable({
  bloque,
  index,
  total,
  estaActivo,
  alSeleccionar,
  alMoverArriba,
  alMoverAbajo,
  alEliminar
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: bloque.id
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: estaActivo ? 'var(--accent-soft)' : 'var(--bg-surface)',
    border: estaActivo ? '2px solid var(--accent)' : '1px solid var(--border-strong)',
    borderRadius: '10px',
    padding: '0.85rem 1rem',
    marginBottom: '0.7rem',
    boxShadow: isDragging ? '0 12px 24px rgba(0,0,0,0.14)' : '0 2px 0 rgba(0,0,0,0.04)',
    zIndex: isDragging ? 999 : 1,
    cursor: 'pointer'
  };

  const btnMini = (deshabilitado) => ({
    width: '30px',
    height: '30px',
    borderRadius: '6px',
    border: '1px solid var(--border-strong)',
    background: 'var(--bg-surface-alt)',
    color: deshabilitado ? 'var(--border-strong)' : 'var(--text-main)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: deshabilitado ? 'not-allowed' : 'pointer',
    padding: 0
  });

  return (
    <div ref={setNodeRef} style={style} onClick={() => alSeleccionar(bloque.id)}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
        {/* ASA DE ARRASTRE + ICONO + TÍTULO */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: 1 }}>
          <button
            type="button"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            title="Arrastrar para reordenar"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'grab',
              touchAction: 'none',
              padding: '4px',
              display: 'inline-flex',
              alignItems: 'center'
            }}
          >
            <IconGrip />
          </button>

          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: estaActivo ? 'var(--accent)' : 'var(--bg-surface-alt)',
              color: estaActivo ? '#fff' : 'var(--secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {iconoPorTipo(bloque.tipo)}
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.66rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                color: 'var(--text-muted)'
              }}
            >
              {ETIQUETAS_TIPO_BLOQUE[bloque.tipo] || 'Bloque'}
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.96rem',
                color: 'var(--text-main)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {bloque.titulo}
            </div>
          </div>
        </div>

        {/* CONTROLES TÁCTILES SUBIR / BAJAR / QUITAR */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
          <button
            type="button"
            disabled={index === 0}
            onClick={(e) => {
              e.stopPropagation();
              alMoverArriba(index);
            }}
            style={btnMini(index === 0)}
            title="Subir bloque"
          >
            <IconArrowUp />
          </button>

          <button
            type="button"
            disabled={index === total - 1}
            onClick={(e) => {
              e.stopPropagation();
              alMoverAbajo(index);
            }}
            style={btnMini(index === total - 1)}
            title="Bajar bloque"
          >
            <IconArrowDown />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              alEliminar(bloque.id);
            }}
            style={{
              ...btnMini(false),
              color: '#b91c1c',
              borderColor: '#fca5a5'
            }}
            title="Eliminar bloque"
          >
            <IconTrash size={14} />
          </button>
        </div>
      </div>

      {/* MINIATURA DE LOGO SI EL BLOQUE TIENE IMAGEN */}
      {bloque.logoUrl && (
        <div
          style={{
            marginTop: '0.75rem',
            paddingTop: '0.65rem',
            borderTop: '1px dashed var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}
        >
          <img
            src={bloque.logoUrl}
            alt="Logo del bloque"
            style={{
              maxHeight: '52px',
              maxWidth: '160px',
              objectFit: 'contain',
              borderRadius: '6px',
              border: '1px solid var(--border-color)',
              background: '#fff',
              padding: '4px'
            }}
          />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Logotipo vinculado a este bloque
          </span>
        </div>
      )}
    </div>
  );
}

export default function ConstructorVisual() {
  const usuarioGuardado = (() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('usuario') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  })();

  const claveInicial = resolverClaveEcosistema(
    localStorage.getItem('gi_entorno_id') || usuarioGuardado?.tipo_empresa
  );

  const construirBloquesBase = (clave) => {
    const eco = ECOSISTEMAS[clave] || ECOSISTEMAS.libre;
    return eco.bloques.map((b, idx) => ({
      ...b,
      id: `mod-${clave}-${idx + 1}`
    }));
  };

  const [plantillaBase, setPlantillaBase] = useState(claveInicial);
  const [elementosLienzo, setElementosLienzo] = useState(() => construirBloquesBase(claveInicial));
  const [idActivo, setIdActivo] = useState(() => `mod-${claveInicial}-1`);
  const [vistaMovil, setVistaMovil] = useState('editor'); // 'editor' | 'preview'
  const [guardando, setGuardando] = useState(false);
  const [guardadoOk, setGuardadoOk] = useState(false);

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    const cargarPlantilla = async () => {
      try {
        const token = localStorage.getItem('token');
        const respuesta = await fetch('http://localhost:5000/api/plantillas', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await respuesta.json();
        if (respuesta.ok && data.status === 'success' && Array.isArray(data.data) && data.data.length > 0) {
          setElementosLienzo(data.data);
          setIdActivo(data.data[0].id);
        }
      } catch (error) {
        console.error('Error al cargar la plantilla:', error);
      }
    };

    cargarPlantilla();
  }, []);

  const cambiarPlantillaBase = (nuevaClave) => {
    setPlantillaBase(nuevaClave);
    if (nuevaClave === 'vacio') {
      setElementosLienzo([]);
      setIdActivo(null);
      return;
    }
    const nuevos = construirBloquesBase(nuevaClave);
    setElementosLienzo(nuevos);
    setIdActivo(nuevos[0]?.id || null);
  };

  const manejarFinArrastre = (evento) => {
    const { active, over } = evento;
    if (active && over && active.id !== over.id) {
      setElementosLienzo((items) => {
        const indiceViejo = items.findIndex((item) => item.id === active.id);
        const indiceNuevo = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, indiceViejo, indiceNuevo);
      });
    }
  };

  const moverBloque = (index, direccion) => {
    const destino = index + direccion;
    if (destino < 0 || destino >= elementosLienzo.length) return;
    setElementosLienzo((items) => arrayMove(items, index, destino));
  };

  const agregarBloque = (tipo, tituloBase) => {
    const nuevoId = `mod-${Date.now()}`;
    setElementosLienzo([...elementosLienzo, { id: nuevoId, tipo, titulo: tituloBase }]);
    setIdActivo(nuevoId);
  };

  const actualizarBloque = (id, nuevosDatos) => {
    setElementosLienzo((items) =>
      items.map((item) => (item.id === id ? { ...item, ...nuevosDatos } : item))
    );
  };

  const eliminarBloque = (id) => {
    const restantes = elementosLienzo.filter((item) => item.id !== id);
    setElementosLienzo(restantes);
    if (idActivo === id) {
      setIdActivo(restantes[0]?.id || null);
    }
  };

  const handleSubirImagen = (e) => {
    const file = e.target.files?.[0];
    if (file && idActivo) {
      const reader = new FileReader();
      reader.onloadend = () => {
        actualizarBloque(idActivo, { logoUrl: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const guardarPlantilla = async () => {
    setGuardando(true);
    setGuardadoOk(false);
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch('http://localhost:5000/api/plantillas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ configuracion: elementosLienzo })
      });

      const data = await respuesta.json();
      if (respuesta.ok && data.status === 'success') {
        setGuardadoOk(true);
        setTimeout(() => setGuardadoOk(false), 3000);
      } else {
        alert('Error al guardar: ' + (data.message || 'Verifica tu sesión'));
      }
    } catch (error) {
      console.error('Error de conexión:', error);
      alert('Problema al conectar con el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const bloqueSeleccionado = elementosLienzo.find((item) => item.id === idActivo);

  const renderVistaPreviaA4 = () => (
    <div
      style={{
        background: '#ffffff',
        color: '#111827',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: 'clamp(1.1rem, 3vw, 2.25rem)',
        boxShadow: 'var(--shadow-tactile)',
        minHeight: '640px'
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.7rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#64748b',
          borderBottom: '1px dashed #cbd5e1',
          paddingBottom: '0.6rem',
          marginBottom: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between'
        }}
      >
        <span>Vista Previa Documento A4</span>
        <span>210 × 297 mm</span>
      </div>

      {elementosLienzo.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#94a3b8' }}>
          El lienzo está vacío. Agrega bloques desde el editor para armar tu documento.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          {elementosLienzo.map((b) => {
            if (b.tipo === 'cabecera') {
              return (
                <div
                  key={b.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    borderBottom: '2px solid #e2e8f0',
                    paddingBottom: '1rem'
                  }}
                >
                  <div>
                    {b.logoUrl && (
                      <img
                        src={b.logoUrl}
                        alt="Logo"
                        style={{ maxHeight: '64px', maxWidth: '190px', objectFit: 'contain', marginBottom: '0.5rem', display: 'block' }}
                      />
                    )}
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem' }}>
                      {usuarioGuardado?.nombre_empresa || 'Tu Empresa S.A.'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.titulo}</div>
                  </div>
                  <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>#FAC-0042</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Fecha: Hoy</div>
                  </div>
                </div>
              );
            }

            if (b.tipo === 'cliente') {
              return (
                <div key={b.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.85rem 1rem' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                    {b.titulo}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: '0.2rem' }}>Cliente Ejemplo Corporativo</div>
                  <div style={{ fontSize: '0.8rem', color: '#475569' }}>cliente@empresa.com · +1 000 000 0000</div>
                </div>
              );
            }

            if (b.tipo === 'tabla') {
              return (
                <div key={b.id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                  <div style={{ background: '#f1f5f9', padding: '0.55rem 0.85rem', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: '#334155' }}>
                    {b.titulo}
                  </div>
                  <div style={{ padding: '0.65rem 0.85rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', borderBottom: '1px solid #f1f5f9' }}>
                    <span>Ítem / Servicio principal (× 2)</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>$240.00</span>
                  </div>
                  <div style={{ padding: '0.65rem 0.85rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
                    <span>Insumo complementario (× 1)</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>$60.00</span>
                  </div>
                </div>
              );
            }

            if (b.tipo === 'totales') {
              return (
                <div key={b.id} style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '2px solid #e2e8f0', paddingTop: '0.85rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{b.titulo}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1.35rem' }}>$300.00</div>
                  </div>
                </div>
              );
            }

            if (b.tipo === 'firma') {
              return (
                <div key={b.id} style={{ paddingTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{ width: '210px', borderTop: '1px solid #64748b', textAlign: 'center', paddingTop: '0.35rem', fontSize: '0.78rem', color: '#475569' }}>
                    {b.titulo}
                  </div>
                </div>
              );
            }

            return (
              <div key={b.id} style={{ borderLeft: '3px solid #94a3b8', paddingLeft: '0.85rem', fontSize: '0.84rem', color: '#334155' }}>
                <strong style={{ display: 'block', marginBottom: '0.2rem' }}>{b.titulo}</strong>
                <span>Detalle o cláusula configurable del documento.</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
      <style>{`
        .gi-builder-grid {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 1.5rem;
          align-items: start;
        }
        .gi-builder-mobile-tabs {
          display: none;
        }
        .gi-builder-preview-desktop {
          margin-top: 1.5rem;
        }
        @media (max-width: 960px) {
          .gi-builder-grid {
            grid-template-columns: 1fr;
          }
          .gi-builder-mobile-tabs {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.5rem;
            margin-bottom: 1rem;
          }
          .gi-builder-hide-mobile {
            display: none !important;
          }
          .gi-builder-preview-desktop {
            margin-top: 0;
          }
        }
      `}</style>

      {/* BARRA SUPERIOR COMPACTA */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.35rem'
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 0.25rem 0', fontFamily: 'var(--font-display)', fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            Diseño de Hoja A4
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Ordena los bloques de tu comprobante y sube el logotipo de tu empresa.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <select
            value={plantillaBase}
            onChange={(e) => cambiarPlantillaBase(e.target.value)}
            aria-label="Cargar estructura base"
            style={{
              padding: '0.62rem 0.85rem',
              borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              color: 'var(--text-main)',
              fontFamily: 'var(--font-body)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            {Object.entries(ECOSISTEMAS).map(([clave, info]) => (
              <option key={clave} value={clave}>
                Base: {info.etiqueta}
              </option>
            ))}
            <option value="vacio">Lienzo en blanco</option>
          </select>

          <button
            type="button"
            onClick={guardarPlantilla}
            disabled={guardando}
            className="gi-btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            {guardadoOk ? <IconCheck size={16} /> : <IconSave />}
            <span>{guardando ? 'Guardando...' : guardadoOk ? 'Plantilla Guardada' : 'Guardar Plantilla'}</span>
          </button>
        </div>
      </div>

      {/* PESTAÑAS TÁCTILES SOLO EN MÓVIL */}
      <div className="gi-builder-mobile-tabs">
        <button
          type="button"
          onClick={() => setVistaMovil('editor')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.45rem',
            padding: '0.72rem',
            borderRadius: '8px',
            border: vistaMovil === 'editor' ? '2px solid var(--accent)' : '1px solid var(--border-strong)',
            background: vistaMovil === 'editor' ? 'var(--accent-soft)' : 'var(--bg-surface)',
            color: vistaMovil === 'editor' ? 'var(--accent)' : 'var(--text-main)',
            fontWeight: 700,
            fontSize: '0.86rem',
            cursor: 'pointer'
          }}
        >
          <IconSliders />
          <span>1. Bloques y Edición</span>
        </button>

        <button
          type="button"
          onClick={() => setVistaMovil('preview')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.45rem',
            padding: '0.72rem',
            borderRadius: '8px',
            border: vistaMovil === 'preview' ? '2px solid var(--accent)' : '1px solid var(--border-strong)',
            background: vistaMovil === 'preview' ? 'var(--accent-soft)' : 'var(--bg-surface)',
            color: vistaMovil === 'preview' ? 'var(--accent)' : 'var(--text-main)',
            fontWeight: 700,
            fontSize: '0.86rem',
            cursor: 'pointer'
          }}
        >
          <IconEye />
          <span>2. Vista Previa A4</span>
        </button>
      </div>

      {/* ZONA PRINCIPAL */}
      <div className="gi-builder-grid">
        {/* COLUMNA IZQUIERDA: BLOQUES ORDENABLES + VISTA PREVIA */}
        <div>
          <div className={vistaMovil === 'preview' ? 'gi-builder-hide-mobile' : ''}>
            <div
              style={{
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-card)',
                padding: '1.15rem'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.85rem',
                  flexWrap: 'wrap',
                  gap: '0.5rem'
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)'
                  }}
                >
                  Estructura Activa ({elementosLienzo.length} bloques)
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Toca un bloque para editarlo o usa ↑ ↓ para moverlo
                </span>
              </div>

              <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={manejarFinArrastre}>
                <SortableContext items={elementosLienzo} strategy={verticalListSortingStrategy}>
                  {elementosLienzo.map((bloque, idx) => (
                    <BloqueSortable
                      key={bloque.id}
                      bloque={bloque}
                      index={idx}
                      total={elementosLienzo.length}
                      estaActivo={idActivo === bloque.id}
                      alSeleccionar={setIdActivo}
                      alMoverArriba={(i) => moverBloque(i, -1)}
                      alMoverAbajo={(i) => moverBloque(i, 1)}
                      alEliminar={eliminarBloque}
                    />
                  ))}
                </SortableContext>
              </DndContext>

              {/* BOTONES RÁPIDOS PARA AÑADIR BLOQUES */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.9rem' }}>
                <button
                  type="button"
                  onClick={() => agregarBloque('texto', 'Nota o Especificación Técnica')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    background: 'var(--bg-surface)',
                    border: '1px dashed var(--border-strong)',
                    color: 'var(--text-main)',
                    padding: '0.5rem 0.85rem',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <IconPlus size={14} />
                  <span>Bloque de Texto</span>
                </button>

                <button
                  type="button"
                  onClick={() => agregarBloque('terminos', 'Términos y Garantía')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    background: 'var(--bg-surface)',
                    border: '1px dashed var(--border-strong)',
                    color: 'var(--text-main)',
                    padding: '0.5rem 0.85rem',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <IconPlus size={14} />
                  <span>Términos y Notas</span>
                </button>

                <button
                  type="button"
                  onClick={() => agregarBloque('firma', 'Firma y Sello Autorizado')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    background: 'var(--bg-surface)',
                    border: '1px dashed var(--border-strong)',
                    color: 'var(--text-main)',
                    padding: '0.5rem 0.85rem',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <IconPlus size={14} />
                  <span>Firma Digital</span>
                </button>
              </div>
            </div>
          </div>

          {/* VISTA PREVIA A4 (Debajo en escritorio / Pestaña 2 en móvil) */}
          <div className={`gi-builder-preview-desktop ${vistaMovil === 'editor' ? 'gi-builder-hide-mobile' : ''}`}>
            {renderVistaPreviaA4()}
          </div>
        </div>

        {/* COLUMNA DERECHA: INSPECTOR DE PROPIEDADES DEL BLOQUE SELECCIONADO */}
        <aside
          className={vistaMovil === 'preview' ? 'gi-builder-hide-mobile' : ''}
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderTop: '4px solid var(--secondary)',
            borderRadius: 'var(--radius-card)',
            padding: '1.35rem',
            boxShadow: 'var(--shadow-tactile)',
            position: 'sticky',
            top: '1.25rem'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '1.12rem',
              marginBottom: '1rem'
            }}
          >
            <IconSliders />
            <span>Propiedades del Bloque</span>
          </div>

          {bloqueSeleccionado ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div
                style={{
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-color)',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: 'var(--secondary)'
                }}
              >
                TIPO: {(ETIQUETAS_TIPO_BLOQUE[bloqueSeleccionado.tipo] || bloqueSeleccionado.tipo).toUpperCase()}
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '0.4rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase'
                  }}
                >
                  Título / Etiqueta Visible
                </label>
                <input
                  type="text"
                  value={bloqueSeleccionado.titulo || ''}
                  onChange={(e) => actualizarBloque(bloqueSeleccionado.id, { titulo: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface-alt)',
                    color: 'var(--text-main)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.92rem'
                  }}
                />
              </div>

              {/* SUBIDA DE LOGOTIPO */}
              <div
                style={{
                  padding: '0.9rem',
                  background: 'var(--bg-surface-alt)',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)'
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    marginBottom: '0.6rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--text-main)',
                    textTransform: 'uppercase'
                  }}
                >
                  <IconImage />
                  <span>Logotipo / Imagen</span>
                </label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSubirImagen}
                  style={{ width: '100%', marginBottom: '0.65rem', fontSize: '0.82rem' }}
                />

                <input
                  type="text"
                  placeholder="O pega enlace directo de imagen..."
                  value={bloqueSeleccionado.logoUrl || ''}
                  onChange={(e) => actualizarBloque(bloqueSeleccionado.id, { logoUrl: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.58rem 0.75rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-main)',
                    fontSize: '0.82rem'
                  }}
                />

                {bloqueSeleccionado.logoUrl && (
                  <div
                    style={{
                      marginTop: '0.75rem',
                      textAlign: 'center',
                      background: '#fff',
                      padding: '0.65rem',
                      borderRadius: '6px',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <img
                      src={bloqueSeleccionado.logoUrl}
                      alt="Vista previa logo"
                      style={{ maxHeight: '72px', maxWidth: '100%', objectFit: 'contain' }}
                    />
                    <button
                      type="button"
                      onClick={() => actualizarBloque(bloqueSeleccionado.id, { logoUrl: '' })}
                      style={{
                        display: 'block',
                        margin: '0.5rem auto 0',
                        background: 'transparent',
                        border: 'none',
                        color: '#b91c1c',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Quitar imagen
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => eliminarBloque(bloqueSeleccionado.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  background: 'transparent',
                  color: '#b91c1c',
                  border: '1px solid #fca5a5',
                  padding: '0.68rem',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  cursor: 'pointer'
                }}
              >
                <IconTrash size={15} />
                <span>Eliminar este Bloque</span>
              </button>
            </div>
          ) : (
            <div
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.88rem',
                background: 'var(--bg-surface-alt)',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px dashed var(--border-strong)',
                lineHeight: 1.5
              }}
            >
              Selecciona cualquier bloque de la lista para editar su título o subir tu logotipo.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}