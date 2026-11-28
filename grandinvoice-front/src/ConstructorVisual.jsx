import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DndContext, 
  closestCenter, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const ECOSISTEMAS = {
  transporte: [
    { tipo: 'cabecera', titulo: '🚚 Logo y Datos de la Flota' },
    { tipo: 'cliente', titulo: '🏢 Remitente / Consignatario' },
    { tipo: 'texto', titulo: '📍 Ruta: Origen - Destino / Guía de Remisión' },
    { tipo: 'tabla', titulo: '📦 Detalle de Carga y Fletes' },
    { tipo: 'totales', titulo: '💰 Subtotal y Total' },
    { tipo: 'terminos', titulo: '⚠️ Condiciones de Carga y Seguro' }
  ],
  mecanica: [
    { tipo: 'cabecera', titulo: '🚗 Taller Mecánico y Automotriz' },
    { tipo: 'cliente', titulo: '👤 Datos del Propietario y Placa/VIN' },
    { tipo: 'texto', titulo: '🛠️ Diagnóstico / Mano de Obra' },
    { tipo: 'tabla', titulo: '⚙️ Lista de Repuestos e Insumos' },
    { tipo: 'totales', titulo: '💰 Total a Pagar' },
    { tipo: 'terminos', titulo: '📜 Garantía del Trabajo (km/días)' }
  ],
  restaurante: [
    { tipo: 'cabecera', titulo: '🍽️ Restaurante / Café (Cabecera)' },
    { tipo: 'cliente', titulo: '👤 Cliente / N° Mesa / Comanda' },
    { tipo: 'tabla', titulo: '🍷 Consumos y Platos' },
    { tipo: 'totales', titulo: '💰 Subtotal + Propina / Servicio' },
    { tipo: 'terminos', titulo: '🙏 ¡Gracias por su preferencia!' }
  ],
  panaderia: [
    { tipo: 'cabecera', titulo: '🥖 Panadería y Pastelería' },
    { tipo: 'cliente', titulo: '👤 Cliente y Fecha de Entrega Encargo' },
    { tipo: 'tabla', titulo: '🎂 Pedido / Kilos / Unidades' },
    { tipo: 'totales', titulo: '💰 Total y Anticipo/Abono' },
    { tipo: 'terminos', titulo: '⚠️ Saldo pendiente contra entrega' }
  ],
  educacion: [
    { tipo: 'cabecera', titulo: '🎓 Institución / Academia' },
    { tipo: 'cliente', titulo: '👤 Nombre del Alumno / Nivel / Grado' },
    { tipo: 'tabla', titulo: '📚 Matrícula, Mensualidad y Materiales' },
    { tipo: 'totales', titulo: '💰 Monto Total Exonerado/Imponible' },
    { tipo: 'firma', titulo: '✍️ Sello y Firma de Colecturía' }
  ],
  musica: [
    { tipo: 'cabecera', titulo: '🎵 Artista / Eventos / Producción' },
    { tipo: 'cliente', titulo: '💼 Empresario / Contratante' },
    { tipo: 'texto', titulo: '🎪 Datos del Evento, Lugar y Horario' },
    { tipo: 'tabla', titulo: '🎸 Show / Alquiler Equipos / Sets' },
    { tipo: 'totales', titulo: '💰 Honorarios e Impuestos/Retención' }
  ],
  servicio_tecnico: [
    { tipo: 'cabecera', titulo: '🛠️ Centro de Servicio Técnico' },
    { tipo: 'cliente', titulo: '👤 Cliente / Orden N°' },
    { tipo: 'texto', titulo: '💻 Equipo, Serie y Falla Reportada' },
    { tipo: 'tabla', titulo: '🔧 Diagnóstico, Repuestos y Servicio' },
    { tipo: 'totales', titulo: '💰 Total General' }
  ],
  salud_bienestar: [
    { tipo: 'cabecera', titulo: '💈 Gym / Estética / Spa / Peluquería' },
    { tipo: 'cliente', titulo: '👤 Socio / Cliente / N° Ficha' },
    { tipo: 'tabla', titulo: '🏋️ Membresía / Tratamiento / Productos' },
    { tipo: 'totales', titulo: '💰 Subtotal y Total' },
    { tipo: 'terminos', titulo: '📅 Vencimiento de Membresía / Cita' }
  ],
  consultoria: [
    { tipo: 'cabecera', titulo: '💼 Consultoría / Software / Profesional' },
    { tipo: 'cliente', titulo: '🏢 Marca / Cliente Corporativo' },
    { tipo: 'texto', titulo: '🎯 Hito del Proyecto / Horas Trabajadas' },
    { tipo: 'tabla', titulo: '📈 Servicios y Entregables' },
    { tipo: 'totales', titulo: '💰 Inversión Total + Retenciones' }
  ],
  retail: [
    { tipo: 'cabecera', titulo: '🛍️ Tienda Comercial / Retail' },
    { tipo: 'cliente', titulo: '👤 Cliente Registrado' },
    { tipo: 'tabla', titulo: '📦 Artículos / SKU / Descuentos' },
    { tipo: 'totales', titulo: '💰 Total Cobrado' },
    { tipo: 'terminos', titulo: '⚠️ Política de Cambios (30 días)' }
  ],
  libre: [
    { tipo: 'cabecera', titulo: '🖼️ Logo y Cabecera Abierta' },
    { tipo: 'cliente', titulo: '👤 Datos del Cliente' },
    { tipo: 'tabla', titulo: '📋 Detalles Libres' },
    { tipo: 'totales', titulo: '💰 Subtotal y Total' }
  ]
};

function BloqueSortable({ id, titulo, logoUrl, alSeleccionar, estaActivo }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    border: estaActivo ? '2px solid #3498db' : '2px dashed #bdc3c7', 
    padding: '1.5rem', 
    marginBottom: '1rem', 
    borderRadius: '8px', 
    background: estaActivo ? '#ebf5fb' : '#f8f9fa', 
    textAlign: 'center', 
    color: estaActivo ? '#2980b9' : '#34495e', 
    fontWeight: 'bold',
    cursor: 'grab', 
    touchAction: 'none',
    boxShadow: transform ? '0 10px 20px rgba(0,0,0,0.1)' : 'none',
    zIndex: transform ? 999 : 1
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} onClick={() => alSeleccionar(id)}>
      <div>{titulo}</div>
      {logoUrl && (
        <img 
          src={logoUrl} 
          alt="Logo del bloque" 
          style={{ maxHeight: '80px', maxWidth: '220px', objectFit: 'contain', marginTop: '10px', borderRadius: '4px', border: '1px solid #ddd', padding: '4px', background: '#fff' }} 
        />
      )}
    </div>
  );
}

export default function ConstructorVisual() {
  const navigate = useNavigate();

  const [elementosLienzo, setElementosLienzo] = useState([
    { id: 'mod-1', tipo: 'cabecera', titulo: '🖼️ Logo y Cabecera' },
    { id: 'mod-2', tipo: 'cliente', titulo: '👤 Datos del Cliente' },
    { id: 'mod-3', tipo: 'tabla', titulo: '📋 Tabla de Artículos' },
    { id: 'mod-4', tipo: 'totales', titulo: '💰 Subtotal y Total' }
  ]);
  
  const [mostrarModalEcosistemas, setMostrarModalEcosistemas] = useState(false);
  const [idActivo, setIdActivo] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const cargarEcosistema = (claveIndustria) => {
    const plantilla = ECOSISTEMAS[claveIndustria] || ECOSISTEMAS.libre;
    const itemsUnicos = plantilla.map((item, index) => ({
      ...item,
      id: `eco-${claveIndustria}-${Date.now()}-${index}`
    }));
    setElementosLienzo(itemsUnicos);
    setMostrarModalEcosistemas(false);
  };

  const manejarFinArrastre = (evento) => {
    const { active, over } = evento;
    if (active && over && active.id !== over.id) {
      setElementosLienzo((items) => {
        const indiceViejo = items.findIndex(item => item.id === active.id);
        const indiceNuevo = items.findIndex(item => item.id === over.id);
        return arrayMove(items, indiceViejo, indiceNuevo);
      });
    }
  };

  const agregarBloque = (tipo, tituloBase) => {
    const nuevoId = `mod-${Date.now()}`;
    setElementosLienzo([...elementosLienzo, { id: nuevoId, tipo, titulo: tituloBase }]);
  };

  const actualizarBloque = (id, nuevosDatos) => {
    setElementosLienzo(items => items.map(item => item.id === id ? { ...item, ...nuevosDatos } : item));
  };

  const handleSubirImagen = (e) => {
    const file = e.target.files[0];
    if (file && idActivo) {
      const reader = new FileReader();
      reader.onloadend = () => {
        actualizarBloque(idActivo, { logoUrl: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const eliminarActivo = () => {
    setElementosLienzo(items => items.filter(item => item.id !== idActivo));
    setIdActivo(null);
  };

  useEffect(() => {
    const cargarPlantilla = async () => {
      try {
        const token = localStorage.getItem('token');
        const respuesta = await fetch('http://localhost:5000/api/plantillas', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await respuesta.json();
        if (respuesta.ok && data.status === 'success' && Array.isArray(data.data)) {
          setElementosLienzo(data.data);
        }
      } catch (error) {
        console.error('Error al cargar la plantilla:', error);
      }
    };

    cargarPlantilla();
  }, []);

  const guardarPlantilla = async () => {
    setGuardando(true);
    try {
      const token = localStorage.getItem('token');
      const respuesta = await fetch('http://localhost:5000/api/plantillas', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ configuracion: elementosLienzo })
      });
      
      const data = await respuesta.json();
      if (respuesta.ok && data.status === 'success') {
        alert('¡Plantilla guardada con éxito en la nube! 💾');
      } else {
        alert('Error al guardar: ' + data.message);
      }
    } catch (error) {
      console.error('Error de conexión:', error);
      alert('Problema al conectar con el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const bloqueSeleccionado = elementosLienzo.find(item => item.id === idActivo);

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'system-ui, sans-serif', backgroundColor: '#ecf0f1' }}>
      
      {/* LATERAL IZQUIERDO: HERRAMIENTAS */}
      <div style={{ width: '270px', background: '#2c3e50', color: '#fff', padding: '1.5rem', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        <button onClick={() => navigate('/')} style={{ background: 'transparent', color: '#bdc3c7', border: '1px solid #7f8c8d', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer', marginBottom: '1.5rem' }}>
          ⬅ Volver al Panel
        </button>
        
        <button 
          onClick={guardarPlantilla} 
          disabled={guardando}
          style={{ background: '#27ae60', color: '#fff', border: 'none', padding: '1rem', borderRadius: '8px', fontWeight: 'bold', cursor: guardando ? 'wait' : 'pointer', marginBottom: '1rem', boxShadow: '0 4px 10px rgba(39, 174, 96, 0.3)' }}
        >
          {guardando ? 'Guardando... ⏳' : '💾 Guardar Plantilla'}
        </button>

        <button 
          onClick={() => setMostrarModalEcosistemas(!mostrarModalEcosistemas)}
          style={{ background: '#f39c12', color: '#fff', border: 'none', padding: '1rem', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginBottom: '1.5rem', boxShadow: '0 4px 10px rgba(243, 156, 18, 0.3)' }}
        >
          🚀 Cargar Ecosistemas
        </button>

        {mostrarModalEcosistemas && (
          <div style={{ background: '#1abc9c', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#fff', fontSize: '0.9rem' }}>Elige tu Industria:</h4>
            
            <div onClick={() => cargarEcosistema('transporte')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>🚚 Logística y Transporte</div>
            <div onClick={() => cargarEcosistema('mecanica')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>🚗 Taller Mecánico</div>
            <div onClick={() => cargarEcosistema('restaurante')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>🍽️ Gastronomía / Restaurantes</div>
            <div onClick={() => cargarEcosistema('panaderia')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>🥖 Panadería / Repostería</div>
            <div onClick={() => cargarEcosistema('educacion')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>🎓 Educación / Academias</div>
            <div onClick={() => cargarEcosistema('musica')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>🎵 Músicos / Eventos</div>
            <div onClick={() => cargarEcosistema('servicio_tecnico')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>🛠️ Servicio Técnico</div>
            <div onClick={() => cargarEcosistema('salud_bienestar')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>💈 Salud, Estética y Gym</div>
            <div onClick={() => cargarEcosistema('consultoria')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>💼 Consultoría / Software</div>
            <div onClick={() => cargarEcosistema('retail')} style={{ fontSize: '0.85rem', padding: '8px', background: 'rgba(0,0,0,0.1)', marginBottom: '5px', borderRadius: '4px', cursor: 'pointer' }}>🛍️ Retail / Tienda Minorista</div>
            
            <div onClick={() => cargarEcosistema('libre')} style={{ fontSize: '0.85rem', padding: '8px', background: '#34495e', marginTop: '10px', borderRadius: '4px', cursor: 'pointer', textAlign: 'center', fontWeight: 'bold' }}>🌐 Ecosistema Libre</div>
            <div onClick={() => { setElementosLienzo([]); setMostrarModalEcosistemas(false); }} style={{ fontSize: '0.85rem', padding: '8px', background: '#e74c3c', marginTop: '5px', borderRadius: '4px', cursor: 'pointer', textAlign: 'center', fontWeight: 'bold' }}>✨ Lienzo en Blanco</div>
          </div>
        )}

        <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>Herramientas</h3>
        
        <div onClick={() => agregarBloque('texto', '📝 Nuevo Texto')} style={{ background: '#34495e', padding: '0.8rem', borderRadius: '8px', marginBottom: '0.5rem', cursor: 'pointer' }}>+ Bloque de Texto</div>
        <div onClick={() => agregarBloque('terminos', '⚠️ Términos y Notas')} style={{ background: '#34495e', padding: '0.8rem', borderRadius: '8px', marginBottom: '0.5rem', cursor: 'pointer' }}>+ Términos y Notas</div>
        <div onClick={() => agregarBloque('firma', '✍️ Firma Digital')} style={{ background: '#34495e', padding: '0.8rem', borderRadius: '8px', marginBottom: '0.5rem', cursor: 'pointer' }}>+ Firma Digital</div>
      </div>

      {/* ÁREA CENTRAL: HOJA A4 */}
      <div style={{ flex: 1, padding: '2rem', display: 'flex', justifyContent: 'center', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: '800px', background: '#fff', padding: '2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', borderRadius: '4px', minHeight: '1000px' }}>
          <h2 style={{ color: '#bdc3c7', textAlign: 'center', marginBottom: '2rem', fontWeight: '400' }}>Área de Diseño A4</h2>
          
          <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={manejarFinArrastre}>
            <SortableContext items={elementosLienzo} strategy={verticalListSortingStrategy}>
              {elementosLienzo.map((bloque) => (
                <BloqueSortable 
                  key={bloque.id} 
                  id={bloque.id} 
                  titulo={bloque.titulo} 
                  logoUrl={bloque.logoUrl}
                  alSeleccionar={setIdActivo}
                  estaActivo={idActivo === bloque.id}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </div>

      {/* LATERAL DERECHO: PROPIEDADES */}
      <div style={{ width: '300px', background: '#fff', borderLeft: '1px solid #bdc3c7', padding: '1.5rem', overflowY: 'auto' }}>
        <h3 style={{ color: '#2c3e50', margin: '0 0 1.5rem 0' }}>Propiedades</h3>

        {bloqueSeleccionado ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: '#ebf5fb', padding: '0.8rem', borderRadius: '6px', color: '#2980b9', fontSize: '0.9rem', fontWeight: 'bold' }}>
              Editando: {bloqueSeleccionado.id}
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#34495e', fontSize: '0.9rem' }}>
                Texto del bloque
              </label>
              <input 
                type="text" 
                value={bloqueSeleccionado.titulo || ''} 
                onChange={(e) => actualizarBloque(bloqueSeleccionado.id, { titulo: e.target.value })}
                style={{ width: '100%', padding: '0.8rem', borderRadius: '6px', border: '1px solid #bdc3c7', boxSizing: 'border-box' }}
              />
            </div>

            {/* SECCIÓN DE SUBIDA Y EDICIÓN DE LOGO */}
            <div style={{ padding: '10px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #dfe6e9' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#34495e', fontSize: '0.85rem' }}>
                🖼️ Logo / Imagen del Bloque
              </label>
              
              <input
                type="file"
                accept="image/*"
                onChange={handleSubirImagen}
                style={{ width: '100%', marginBottom: '10px', fontSize: '0.8rem' }}
              />

              <input
                type="text"
                placeholder="O pega URL de la imagen..."
                value={bloqueSeleccionado.logoUrl || ''}
                onChange={(e) => actualizarBloque(bloqueSeleccionado.id, { logoUrl: e.target.value })}
                style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid #bdc3c7', fontSize: '0.8rem', boxSizing: 'border-box' }}
              />

              {bloqueSeleccionado.logoUrl && (
                <div style={{ marginTop: '10px', textAlign: 'center', background: '#fff', padding: '5px', borderRadius: '6px', border: '1px solid #eee' }}>
                  <p style={{ margin: '0 0 5px 0', fontSize: '0.75rem', color: '#7f8c8d' }}>Vista previa:</p>
                  <img 
                    src={bloqueSeleccionado.logoUrl} 
                    alt="Logo Seleccionado" 
                    style={{ maxHeight: '70px', maxWidth: '100%', objectFit: 'contain' }} 
                  />
                </div>
              )}
            </div>

            <button 
              onClick={eliminarActivo}
              style={{ marginTop: '1rem', background: '#e74c3c', color: '#fff', border: 'none', padding: '0.8rem', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              🗑️ Eliminar Bloque
            </button>
          </div>
        ) : (
          <p style={{ color: '#7f8c8d', fontSize: '0.95rem', background: '#f8f9fa', padding: '1rem', borderRadius: '8px', border: '1px dashed #bdc3c7' }}>
            👆 Haz clic en un bloque del lienzo para editar sus propiedades y subir tu logo.
          </p>
        )}
      </div>

    </div>
  );
}