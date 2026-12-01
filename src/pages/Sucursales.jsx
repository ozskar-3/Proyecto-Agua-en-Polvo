import { useState } from 'react';
import { sucursales, urlMapa } from '../data/sucursales';

export default function Sucursales() {
  const [seleccionada, setSeleccionada] = useState(sucursales[0]);

  return (
    <div className="container my-4 my-md-5">
      <div className="text-center mb-4">
        <h2 className="fw-bold text-dark mb-1">Sucursales y Horarios de Atención</h2>
        <p className="text-muted small mb-0">
          Retira tu pedido o visítanos en cualquiera de nuestras tiendas disponibles.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          {sucursales.map((suc) => {
            const esActiva = seleccionada.id === suc.id;
            return (
              <article
                key={suc.id}
                onClick={() => setSeleccionada(suc)}
                className={`card border-0 rounded-4 mb-3 shadow-sm bg-white ${
                  esActiva ? 'border border-danger border-2' : ''
                }`}
                style={{
                  cursor: 'pointer',
                  outline: esActiva ? '2px solid #E4002B' : '1px solid rgba(0,0,0,0.06)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div className="card-body text-start p-4">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h3 className="h5 fw-bold text-dark mb-0">{suc.nombre}</h3>
                    {esActiva && (
                      <span className="badge bg-danger rounded-pill px-3 py-1">
                        Seleccionada
                      </span>
                    )}
                  </div>

                  <p className="small text-muted mb-1">📍 {suc.direccion}</p>
                  <p className="small text-muted mb-3">📞 {suc.telefono}</p>

                  <table className="table table-sm small mb-3">
                    <tbody>
                      {suc.horarios.map((h) => (
                        <tr key={h.dias}>
                          <th scope="row" className="fw-normal text-secondary border-0 py-1">
                            {h.dias}
                          </th>
                          <td className="text-end fw-semibold text-dark border-0 py-1">
                            {h.horas}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <button
                    type="button"
                    className={`btn btn-pill btn-sm px-3 fw-semibold ${
                      esActiva ? 'btn-danger' : 'btn-outline-dark'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSeleccionada(suc);
                    }}
                    aria-pressed={esActiva}
                  >
                    {esActiva ? '✓ Viendo en el mapa' : 'Ver en el mapa'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="col-lg-7">
          <div className="card border-0 rounded-4 shadow-sm h-100 overflow-hidden bg-white">
            <div
              className="card-header text-white fw-bold d-flex justify-content-between align-items-center py-3 px-4"
              style={{ backgroundColor: '#0B0C0E' }}
            >
              <span>📍 {seleccionada.nombre}</span>
              <span className="small text-white-50 fw-normal">{seleccionada.direccion}</span>
            </div>
            <iframe
              title={`Mapa de ${seleccionada.nombre}`}
              src={urlMapa(seleccionada.direccion)}
              className="w-100 flex-grow-1 border-0"
              style={{ minHeight: '420px' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}