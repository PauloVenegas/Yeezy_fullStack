import { useEffect, useState } from 'react';
import { t } from '../i18n/ui.js';

const tallasCalzado = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

// Tallas disponibles según la sección del producto.
const tallasPorSeccion = {
  top: [1, 2, 3],
  bottom: [1, 2, 3],
  under: [1, 2, 3],
  accesorio: [1],
  merch: [1, 2, 3],
};

function tallasDe(seccion) {
  return tallasPorSeccion[seccion] ?? tallasCalzado;
}

export default function FichaProducto({ producto, lang = 'es', onElegir, onCerrar }) {
  const tx = t(lang);
  const [info, setInfo] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const agotado = Number(producto.stock) < 1;

  function salir(despues) {
    if (saliendo) return;
    setSaliendo(true);
    window.setTimeout(despues, 250);
  }

  function cerrar() {
    salir(onCerrar);
  }

  function elegir(talla) {
    salir(() => onElegir(talla));
  }

  useEffect(() => {
    function tecla(event) {
      if (event.key === 'Escape') cerrar();
    }
    window.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tecla);
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className={`ficha-fondo${saliendo ? ' saliendo' : ''}`} onClick={cerrar}>
      <div
        className="ficha"
        role="dialog"
        aria-modal="true"
        aria-label={producto.nombre}
        onClick={(event) => event.stopPropagation()}
      >
        <button className="ficha-cerrar" type="button" aria-label={tx.cerrar} onClick={cerrar}>
          X
        </button>
        <div className="ficha-imagen">
          {producto.imagen && <img src={producto.imagen} alt={producto.nombre} />}
        </div>
        <h2 className="ficha-nombre">{producto.nombre}</h2>
        <p className="ficha-precio">${Number(producto.precio).toFixed(2)}</p>
        <p className="ficha-titulo">{agotado ? tx.agotado : tx.elegirTalla}</p>
        <div className="ficha-tallas">
          {tallasDe(producto.seccion).map((talla) => (
            <button
              key={talla}
              type="button"
              disabled={agotado}
              onClick={() => elegir(String(talla))}
            >
              {talla}
            </button>
          ))}
        </div>
        <button
          className="ficha-info-btn"
          type="button"
          aria-expanded={info}
          onClick={() => setInfo(!info)}
        >
          {tx.informacion}
        </button>
        {info && (
          <p className="ficha-info">
            {tx.infoTexto}: {producto.seccion}. {tx.disponibles}: {producto.stock}
          </p>
        )}
      </div>
    </div>
  );
}