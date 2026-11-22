import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import html2pdf from 'html2pdf.js';

export default function FacturaPublica() {
  const { id } = useParams();
  const [factura, setFactura] = useState(null);
  const [plantilla, setPlantilla] = useState([]);
  const [cargando, setCargando] = useState(true);

  const componenteRef = useRef();

  const descargarPDF = () => {
    const elemento = componenteRef.current;
    const opciones = {
      margin: [10, 10, 10, 10],
      filename: `Comprobante_${factura.numero_factura}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opciones).from(elemento).save();
  };

  useEffect(() => {
    const cargarDatosPublicos = async () => {
      try {
        // Consultamos la ruta pública (sin headers de token JWT)
        const resFactura = await fetch(`http://localhost:5000/api/facturas/publica/${id}`);
        const dataFactura = await resFactura.json();

        if (resFactura.ok && dataFactura.status === 'success') {
          setFactura(dataFactura.data);
          if (dataFactura.data.plantilla_config) {
            try {
              const parsed = typeof dataFactura.data.plantilla_config === 'string' 
                ? JSON.parse(dataFactura.data.plantilla_config) 
                : dataFactura.data.plantilla_config;
              setPlantilla(parsed);
            } catch (e) {
              setPlantilla([]);
            }
          }
        }
      } catch (error) {
        console.error('Error al cargar factura pública:', error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatosPublicos();
  }, [id]);

  if (cargando) return <h2 style={{ textAlign: 'center', marginTop: '50px', color: '#2c3e50', fontFamily: 'sans-serif' }}>Cargando comprobante... ⏳</h2>;
  if (!factura) return <h2 style={{ textAlign: 'center', marginTop: '50px', color: '#e74c3c', fontFamily: 'sans-serif' }}>Este comprobante no existe o no está disponible.</h2>;

  const bloqueCabecera = plantilla.find(b => b.tipo === 'cabecera' || (b.id && (b.id.includes('cabecera') || b.id.includes('logo'))));
  const logoUrl = bloqueCabecera?.logoUrl;

  return (
    <div style={{ padding: '2rem 1rem', backgroundColor: '#0a0915', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: 'system-ui, sans-serif' }}>
      
      {/* REGLAS DE IMPRESIÓN */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #hoja-publica, #hoja-publica * { visibility: visible; }
          #hoja-publica { position: absolute; left: 0; top: 0; width: 100% !important; box-shadow: none !important; padding: 20px !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      {/* BARRA SUPERIOR PARA EL CLIENTE */}
      <div style={{ width: '100%', maxWidth: '850px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <span style={{ color: '#00f0ff', fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '1px' }}>GRANDINVOICE DIGITAL</span>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => window.print()}
            style={{ padding: '10px 18px', background: '#34495e', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            🖨️ Imprimir
          </button>
          <button 
            onClick={descargarPDF}
            style={{ padding: '10px 20px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 12px rgba(39, 174, 96, 0.4)' }}
          >
            📄 Descargar PDF
          </button>
        </div>
      </div>

      {/* COMPROBANTE IMPRESO */}
      <div 
        id="hoja-publica"
        ref={componenteRef} 
        style={{ width: '100%', maxWidth: '850px', background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', minHeight: '950px', boxSizing: 'border-box' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e1e8ed', paddingBottom: '20px', marginBottom: '25px' }}>
          <div>
            {logoUrl && (
              <img 
                src={logoUrl} 
                alt="Logo Empresa" 
                style={{ maxHeight: '80px', maxWidth: '240px', objectFit: 'contain', marginBottom: '10px', display: 'block' }} 
              />
            )}
            <h1 style={{ color: '#1e272e', margin: 0, fontSize: '1.8rem', fontWeight: 'bold' }}>{factura.empresa_nombre || 'GrandInvoice'}</h1>
            <p style={{ color: '#808e9b', margin: '4px 0 0 0', fontSize: '0.9rem' }}>Comprobante de Venta Oficial</p>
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

        <div style={{ backgroundColor: '#f8f9fa', padding: '18px', borderRadius: '8px', marginBottom: '25px' }}>
          <strong style={{ display: 'block', color: '#2c3e50', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '6px' }}>Facturado a:</strong>
          <h3 style={{ margin: '0 0 4px 0', color: '#1e272e', fontSize: '1.1rem' }}>{factura.cliente_nombre}</h3>
          <p style={{ margin: '0 0 2px 0', color: '#808e9b', fontSize: '0.9rem' }}>✉️ {factura.cliente_email}</p>
          <p style={{ margin: 0, color: '#808e9b', fontSize: '0.9rem' }}>📞 {factura.cliente_telefono}</p>
        </div>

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