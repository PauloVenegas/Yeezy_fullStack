import { useEffect, useRef, useState } from 'react';
import { addToCart } from '../lib/cart.js';
import { t, ruta } from '../i18n/ui.js';
import FichaProducto from './FichaProducto.jsx';

export default function ProductGrid({ productos, tipo, renderAccion, lang = 'es' }) {
  const tx = t(lang);
  const [aviso, setAviso] = useState('');
  const [abierto, setAbierto] = useState(null);
  const avisoTimeout = useRef(null);

  useEffect(() => () => window.clearTimeout(avisoTimeout.current), []);

  function agregarAlCarrito(producto, talla = '') {
    try {
      addToCart(producto, tipo, talla);
      setAviso({ texto: tx.anadido(talla ? `${producto.nombre} (${talla})` : producto.nombre), error: false });
    } catch (error) {
      setAviso({
        texto: error instanceof Error ? error.message : tx.errorCarrito,
        error: true,
      });
    }

    window.clearTimeout(avisoTimeout.current);
    avisoTimeout.current = window.setTimeout(() => setAviso(''), 3500);
  }

  function elegirTalla(talla) {
    agregarAlCarrito(abierto, talla);
    setAbierto(null);
  }

  return (
    <>
      <section className="grid">
        {productos.map((p) => (
          <div className="producto" key={p.id}>
            {tipo ? (
              <button
                className="imagen imagen-agregar"
                type="button"
                aria-label={tx.anadirAria(p.nombre)}
                title={Number(p.stock) < 1 ? tx.agotado : tx.anadir}
                disabled={Number(p.stock) < 1}
                onClick={() => (tipo === 'ropa' ? setAbierto(p) : agregarAlCarrito(p))}
              >
                {p.imagen ? <img src={p.imagen} alt={p.nombre} /> : <div className="sin-imagen" />}
              </button>
            ) : (
              <div className="imagen">
                {p.imagen ? <img src={p.imagen} alt={p.nombre} /> : <div className="sin-imagen" />}
              </div>
            )}
            <p className="nombre">{p.nombre}</p>
            {p.precio != null && <p className="nombre">${Number(p.precio).toFixed(2)}</p>}
            {p.stock === 0 && <p className="estado">{tx.agotado}</p>}
            {renderAccion?.(p)}
          </div>
        ))}
      </section>
      {abierto && (
        <FichaProducto
          producto={abierto}
          lang={lang}
          onElegir={elegirTalla}
          onCerrar={() => setAbierto(null)}
        />
      )}
      {aviso && (
        <p className={`cart-notice${aviso.error ? ' cart-notice-error' : ''}`} role={aviso.error ? 'alert' : 'status'}>
          {aviso.texto} {!aviso.error && <a href={ruta(lang, '/carrito')}>{tx.verCarrito}</a>}
        </p>
      )}
    </>
  );
}