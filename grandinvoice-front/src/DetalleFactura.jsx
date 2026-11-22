import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import html2pdf from 'html2pdf.js';

export default function DetalleFactura() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [factura, setFactura] = useState(null);
  const [plantilla, setPlantilla] = useState([]);
  const [cargando, setCargando] = useState(true);

  const componenteRef = useRef();

  // Función para descargar PDF
  const descargarPDF = () => {
    const elemento = componenteRef.current;
    const opciones = {
      margin: [10, 10, 10, 10],
      filename: `Factura_${factura.numero_factura}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opciones).from(elemento).save();
  };

  // Función para impresión directa del navegador
  const ejecutarImpresionDirecta = () => {
    window.print();
  };

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        // 1. Cargamos la factura
        const resFactura = await fetch(`http://localhost:5000/api/facturas/${id}`, { headers });
        const dataFactura = await resFactura.json();
        
        // 2. Cargamos la plantilla visual guardada
        const resPlantilla = await fetch('http://localhost:5000/api/plantillas', { headers });
        const dataPlantilla = await resPlantilla.json();

        if (resFactura.ok && dataFactura.status === 'success') {
          setFactura(dataFactura.data);
        }
        
        if (resPlantilla.ok && dataPlantilla.status === 'success') {
          setPlantilla(dataPlantilla.data);
        } else {
          setPlantilla([
            { id: '1', tipo: 'cabecera' },
            { id: '2', tipo: 'cliente' },
            { id: '3', tipo: 'tabla' },
            { id: '4', tipo: 'totales' }
          ]);
        }
      } catch (error) {
        console.error('Error al cargar la factura:', error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, [id]);

  if (cargando) return <h2 style={{textAlign: 'center', marginTop: '50px', color: '#2c3e50'}}>Cargando comprobante... ⏳</h2>;
  if (!factura) return <h2 style={{textAlign: 'center', color: '#e74c3c'}}>No se encontró la factura.</h2>;

  // Extraemos si la cabecera tiene logo asignado
  const bloqueCabecera = plantilla.find(b => b.tipo === 'cabecera' || b.id.includes('cabecera') || b.id.includes('logo'));
  const logoUrl = bloqueCabecera?.logoUrl;

  return (
    <div style={{ padding: '2rem', backgroundColor: '#f4f6f9', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* REGLAS DE IMPRESIÓN DIRECTA */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #hoja-factura, #hoja-factura * {
            visibility: visible;
          }
          #hoja-factura {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            box-shadow: none !important;
            padding: 20px !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* BARRA SUPERIOR DE BOTONES */}
      <div style={{ width: '100%', maxWidth: '850px', display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/facturas/historial')} style={{ padding: '10px 18px', background: '#4a6572', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
          ⬅ Volver
        </button>

        <button 
          onClick={ejecutarImpresionDirecta}
          style={{ padding: '10px 18px', background: '#00a8ff', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          🖨️ Imprimir Directo
        </button>

        <button 
          onClick={descargarPDF} 
          style={{ padding: '10px 18px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          📄 Ver / Descargar PDF
        </button>

        <button 
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            alert('¡Enlace de la factura copiado al portapapeles!');
          }} 
          style={{ padding: '10px 18px', background: '#9b59b6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          🔗 Copiar Enlace Digital
        </button>

        <button 
          onClick={() => {
            const msj = encodeURIComponent(`Hola ${factura.cliente_nombre}, adjunto el comprobante de venta #${factura.numero_factura} por un total de $${factura.monto}.`);
            window.open(`https://wa.me/${factura.cliente_telefono || ''}?text=${msj}`, '_blank');
          }} 
          style={{ padding: '10px 18px', background: '#25D366', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          💬 WhatsApp
        </button>
      </div>

      {/* PAPEL BLANCO FACTURA */}
      <div 
        id="hoja-factura"
        ref={componenteRef} 
        style={{ width: '100%', maxWidth: '850px', background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 8px 25px rgba(0,0,0,0.08)', minHeight: '1000px', boxSizing: 'border-box' }}
      >
        {/* CABECERA CON LOGO Y NÚMERO DE FACTURA */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e1e8ed', paddingBottom: '20px', marginBottom: '25px' }}>
          <div>
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt="Logo Empresa" 
                style={{ maxHeight: '80px', maxWidth: '240px', objectFit: 'contain', marginBottom: '10px', display: 'block' }} 
              />
            ) : null}
            <h1 style={{ color: '#1e272e', margin: 0, fontSize: '1.8rem', fontWeight: 'bold' }}>GrandInvoice</h1>
            <p style={{ color: '#808e9b', margin: '4px 0 0 0', fontSize: '0.9rem' }}>Comprobante de Venta</p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <h2 style={{ color: '#00a8ff', margin: 0, fontSize: '1.6rem', fontWeight: 'bold' }}>#{factura.numero_factura}</h2>
            <p style={{ margin: '4px 0 0 0', color: '#808e9b', fontSize: '0.85rem' }}>Fecha: {new Date(factura.fecha_emision).toLocaleDateString()}</p>
            <span style={{ 
              display: 'inline-block', 
              marginTop: '8px', 
              padding: '4px 12px', 
              borderRadius: '12px', 
              fontSize: '0.75rem', 
              fontWeight: 'bold', 
              backgroundColor: factura.estado === 'pagada' ? '#d4edda' : '#fff3cd',
              color: factura.estado === 'pagada' ? '#155724' : '#856404',
              textTransform: 'uppercase'
            }}>
              {factura.estado || 'PENDIENTE'}
            </span>
          </div>
        </div>

        {/* DATOS DEL CLIENTE */}
        <div style={{ backgroundColor: '#f8f9fa', padding: '18px', borderRadius: '8px', marginBottom: '25px' }}>
          <strong style={{ display: 'block', color: '#2c3e50', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '6px' }}>Facturado a:</strong>
          <h3 style={{ margin: '0 0 4px 0', color: '#1e272e', fontSize: '1.1rem' }}>{factura.cliente_nombre}</h3>
          <p style={{ margin: '0 0 2px 0', color: '#808e9b', fontSize: '0.9rem' }}>✉️ {factura.cliente_email}</p>
          <p style={{ margin: 0, color: '#808e9b', fontSize: '0.9rem' }}>📞 {factura.cliente_telefono}</p>
        </div>

        {/* TABLA DE ARTÍCULOS */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f2f6', color: '#485460', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Descripción</th>
              <th style={{ padding: '12px', textAlign: 'center' }}>Cant.</th>
              <th style={{ padding: '12px', textAlign: 'right' }}>P. Unitario</th>
              <th style={{ padding: '12px', textAlign: 'right' }}>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {factura.detalles && factura.detalles.length > 0 ? (
              factura.detalles.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid #f1f2f6' }}>
                  <td style={{ padding: '14px 12px', color: '#1e272e', fontWeight: '500' }}>{item.descripcion}</td>
                  <td style={{ padding: '14px 12px', textAlign: 'center', color: '#485460' }}>{item.cantidad}</td>
                  <td style={{ padding: '14px 12px', textAlign: 'right', color: '#485460' }}>${item.precio_unitario}</td>
                  <td style={{ padding: '14px 12px', textAlign: 'right', fontWeight: 'bold', color: '#1e272e' }}>${item.subtotal}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#808e9b' }}>Sin detalles registrados.</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* TOTALES */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#485460', marginRight: '15px' }}>TOTAL:</span>
            <span style={{ fontSize: '1.8rem', fontWeight: '900', color: '#1e272e' }}>${factura.monto}</span>
          </div>
        </div>

      </div>

    </div>
  );
}