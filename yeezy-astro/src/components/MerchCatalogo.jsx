import { useEffect, useState } from 'react';
import ProductGrid from './ProductGrid.jsx';
import { getProductos } from '../lib/api.js';
import { suscribirProductoNuevo } from '../lib/realtime.js';
import { t, ruta } from '../i18n/ui.js';

// Merch = productos de ropa cuya categoría se llama "MERCH".
const SECCION_MERCH = 'merch';

export default function MerchCatalogo({ lang = 'es' }) {
  const tx = t(lang);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelado = false;
    setCargando(true);
    getProductos()
      .then((items) => {
        if (!cancelado) setProductos(items);
      })
      .catch((cause) => {
        if (!cancelado) {
          setProductos([]);
          setError(cause instanceof Error ? (cause.message === 'Iniciar Sesion' ? tx.pideLogin : cause.message) : tx.errorCatalogo);
        }
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  // Tiempo real: si el admin crea una prenda, aparece sin recargar la página.
  useEffect(() => {
    if (cargando || error) return undefined;

    return suscribirProductoNuevo('ropa', (prenda) => {
      setProductos((actuales) =>
        actuales.some((actual) => actual.id === prenda.id)
          ? actuales
          : [...actuales, prenda].sort((a, b) => a.nombre.localeCompare(b.nombre)),
      );
    });
  }, [cargando, error]);

  const items = productos.filter((producto) => producto.seccion === SECCION_MERCH);

  return (
    <>
      {cargando && <p className="form-msg" role="status">{tx.cargandoRopa}</p>}
      {error && (
        <p className="form-msg" role="alert">
          {error} <a href={ruta(lang, '/login')}>{tx.iniciaSesion}</a>
        </p>
      )}
      {!cargando && !error && items.length === 0 && <p className="form-msg" role="status">{tx.sinMerch}</p>}
      {!cargando && !error && <ProductGrid productos={items} tipo="ropa" lang={lang} />}
    </>
  );
}