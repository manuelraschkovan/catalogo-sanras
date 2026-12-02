import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Search, Upload, Package, X, Download, ShoppingCart, Plus, Minus, Trash2, Send, LogOut, Truck, AlertCircle, Users, Settings, FileSpreadsheet, Check, Pencil, Home, ChevronDown, ChevronLeft, ChevronRight, Menu, KeyRound, ClipboardList } from 'lucide-react';

// Paleta de colores Distribuidora San-Ras SA
const COLORS = {
  azul: '#1e2a6e',
  azulOscuro: '#15205a',
  azulClaro: '#2d3a8a',
  gris: '#9ca3af',
  grisClaro: '#e5e7eb',
  // Azul para TEXTO: usa una variable CSS que se aclara en modo oscuro
  // (ver CSS_MODO_OSCURO). En claro vale el azul de marca; en oscuro, un azul claro legible.
  azulTexto: 'var(--sr-azul-texto, #1e2a6e)',
};

// Paleta del MODO REVENDEDOR: verde esmeralda/teal. Distinto del azul San-Ras
// para que el revendedor note al instante que está en su módulo (y evoca ganancia).
const VERDE_REV = {
  principal: '#0f766e',   // teal 700
  oscuro:    '#115e59',   // teal 800
  claro:     '#14b8a6',   // teal 500
  fondo:     '#f0fdfa',   // teal 50
};

// Color del MODO VENDEDOR (naranja/ámbar, distinto del azul cliente y verde revendedor)
const NARANJA_VEND = {
  principal: '#ea580c',   // orange 600
  oscuro:    '#c2410c',   // orange 700
  claro:     '#fb923c',   // orange 400
  fondo:     '#fff7ed',   // orange 50
};

// URL del logo desde Cloudinary
const LOGO_URL = 'https://res.cloudinary.com/dijfepcwx/image/upload/f_auto,q_auto/LOGO_DISTRIBUIDORA_i3ljp2.jpg';

// ============================================================
//  MODO OSCURO
// ============================================================
//  Enfoque sin tocar las ~500 clases de color de la app: un bloque de CSS
//  que, cuando el <body> tiene la clase "dark", redefine qué significan las
//  clases neutras de Tailwind (fondos blancos/grises y textos grises). Los
//  colores de marca (azul San-Ras, verde revendedor) se conservan.
//  La preferencia se guarda en localStorage y se comparte entre componentes
//  con un evento propio ('sanras-tema'), para no pasar props por toda la app.
const CLAVE_TEMA = 'sanras_tema';

function temaGuardado() {
  try { return window.localStorage.getItem(CLAVE_TEMA) === 'oscuro' ? 'oscuro' : 'claro'; }
  catch (e) { return 'claro'; }
}

function aplicarTema(tema) {
  try {
    if (tema === 'oscuro') document.body.classList.add('dark');
    else document.body.classList.remove('dark');
  } catch (e) {}
}

function fijarTema(tema) {
  try { window.localStorage.setItem(CLAVE_TEMA, tema); } catch (e) {}
  aplicarTema(tema);
  try { window.dispatchEvent(new CustomEvent('sanras-tema', { detail: tema })); } catch (e) {}
}

// Hook: devuelve el tema actual y se re-renderiza cuando cambia en cualquier lado.
function useTema() {
  const [tema, setTema] = useState(temaGuardado());
  useEffect(() => {
    aplicarTema(tema);
    const h = (e) => setTema(e.detail || temaGuardado());
    window.addEventListener('sanras-tema', h);
    return () => window.removeEventListener('sanras-tema', h);
    // eslint-disable-next-line
  }, []);
  return tema;
}

// CSS del modo oscuro. Se inyecta una sola vez (en el wrapper App).
// Paleta: slate oscuro neutro. Superficies en capas (fondo < tarjeta < elevado)
// para que las tarjetas se despeguen del fondo y no quede todo plano.
//   fondo página  #0b1220
//   tarjeta        #1b2436
//   elevado/hover  #243045
//   borde          #2e3b52
//   texto          #e6eaf2 / secundario #9aa7bd
const CSS_MODO_OSCURO = `
  /* Variable del azul de marca cuando se usa como TEXTO. En claro, el azul normal.
     En oscuro, un azul claro legible. Todos los textos azules de la app la usan. */
  :root { --sr-azul-texto: #1e2a6e; }
  body.dark { --sr-azul-texto: #8ab4ff; }

  body.dark { background-color: #0b1220; color: #e6eaf2; }

  /* --- Superficies --- */
  body.dark .bg-white { background-color: #1b2436 !important; }
  body.dark .bg-gray-50 { background-color: #141c2b !important; }
  body.dark .bg-gray-100 { background-color: #243045 !important; }
  body.dark .bg-gray-200 { background-color: #2e3b52 !important; }
  body.dark .hover\\:bg-gray-50:hover { background-color: #243045 !important; }
  body.dark .hover\\:bg-gray-100:hover { background-color: #2e3b52 !important; }

  /* --- Textos grises -> claros --- */
  body.dark .text-gray-900 { color: #f3f6fb !important; }
  body.dark .text-gray-800 { color: #e6eaf2 !important; }
  body.dark .text-gray-700 { color: #cdd6e6 !important; }
  body.dark .text-gray-600 { color: #b4c0d4 !important; }
  body.dark .text-gray-500 { color: #9aa7bd !important; }
  body.dark .text-gray-400 { color: #8593aa !important; }

  /* --- Bordes --- */
  body.dark .border, body.dark .border-t, body.dark .border-b, body.dark .border-2,
  body.dark .border-gray-200, body.dark .border-gray-300 { border-color: #2e3b52 !important; }

  /* --- Inputs --- */
  body.dark input, body.dark select, body.dark textarea {
    background-color: #0f1726 !important; color: #e6eaf2 !important; border-color: #2e3b52 !important;
  }
  body.dark input::placeholder, body.dark textarea::placeholder { color: #6b7893 !important; }

  /* --- Sombras un poco más marcadas para separar tarjetas --- */
  body.dark .shadow, body.dark .shadow-sm, body.dark .shadow-md, body.dark .shadow-lg, body.dark .shadow-2xl {
    box-shadow: 0 2px 10px rgba(0,0,0,0.5) !important;
  }

  /* --- Hueco de relleno de marca (tiene fondo inline claro) --- */
  body.dark .relleno-marca { background-color: #141c2b !important; }

  /* --- Avisos suaves: fondos oscuros tintados + texto legible --- */
  body.dark .bg-green-50 { background-color: #10251d !important; }
  body.dark .text-green-700, body.dark .text-green-800 { color: #6ee7b7 !important; }
  body.dark .bg-red-50 { background-color: #2a1618 !important; }
  body.dark .text-red-600, body.dark .text-red-700 { color: #fca5a5 !important; }
  body.dark .bg-amber-50 { background-color: #2a2109 !important; }
  body.dark .text-amber-700, body.dark .text-amber-800 { color: #fcd34d !important; }
  body.dark .bg-blue-50 { background-color: #14233d !important; }
  body.dark .text-blue-800 { color: #93c5fd !important; }
  body.dark .bg-orange-50 { background-color: #2a1c0d !important; }
  body.dark .text-orange-800 { color: #fdba74 !important; }

  /* Chips de marca (bg-blue-100 / text-blue-800) */
  body.dark .bg-blue-100 { background-color: #1e3a5f !important; }
  body.dark .bg-green-100 { background-color: #14402e !important; }
  body.dark .text-green-700 { color: #6ee7b7 !important; }

  /* El azul de marca como TEXTO es muy oscuro sobre fondo oscuro: lo aclaramos. */
  body.dark .precio-marca, body.dark .azul-marca { color: #7da7ff !important; }

  /* La foto del producto conserva su fondo claro mientras carga (se ve la imagen igual) */
`;

// ============================================================
//  BACKEND SAN-RAS (conexión con Flexxus)
// ============================================================
//  Esta es la dirección del backend que lee los productos y precios
//  desde Flexxus. Cuando cambie el túnel, actualizá SOLO esta línea.
//  (La de trycloudflare es temporal; con el dominio fijo se cambia acá.)
const BACKEND_URL = 'https://backend.distribuidorasanras.com';

// ============================================================
//  GOOGLE PLACES — autocompletado de direcciones en el registro
// ============================================================
//  Pegá acá abajo, entre las comillas, la API key de Google que creaste
//  en Google Cloud (la que restringiste a este catálogo + Places API New).
//  Si la dejás vacía (''), el campo dirección funciona como siempre
//  (input común, escrito a mano), sin autocompletado. Nada se rompe.
const GOOGLE_MAPS_API_KEY = 'AIzaSyAtRYj78FfaaqTVgMmFs0I8QH1xQgd4rew';

// Convierte un producto que viene del backend al formato que usa el catálogo.
// El backend manda: { codigo, descripcion, marca, precio, stock, sinStock, porBulto }
// Ojo: el backend ya manda SOLO el precio de la lista del cliente (más seguro),
// así que lo guardamos en las 5 posiciones para no romper el resto del código.
const convertirProductoBackend = (p, indice) => {
  const precio = Number(p.precio) || 0;
  // Para categorizar usamos la descripción CON prefijos (original);
  // para mostrar, la limpia (sin AFJ, BLT, etc.).
  const descParaCategoria = p.descripcionOriginal || p.descripcion || '';
  return {
    id: indice + 1,
    nombre: p.descripcion || '',
    descripcionOriginal: p.descripcionOriginal || '',
    categoria: detectarCategoriaEspecial(descParaCategoria, p.marca) || 'Otros',
    codigo: p.codigo || '',
    marca: p.marca || '',
    imagen: obtenerUrlImagen(p.codigo, p.descripcion),
    porBulto: !!p.soloBulto,       // con BLT = solo bulto cerrado
    unidadesPorBulto: 1,           // el precio de Flexxus ya es el de venta
    stock: Number(p.stock) || 0,
    sinStock: !!p.sinStock,
    soloBulto: !!p.soloBulto,
    empaque: p.empaque || null,    // desglose calculado por el backend
    sinPrecio: !!p.sinPrecio,      // modo previsualización (sin precios)
    // Mismo precio en las 5 posiciones: el backend ya filtró por la lista del cliente
    precios: { 1: precio, 2: precio, 3: precio, 4: precio, 5: precio },
  };
};

// Configuración de Cloudinary para fotos de productos
const CLOUDINARY_CLOUD = 'dijfepcwx';
// Las fotos se buscan por código directamente.
// El public_id de cada foto en Cloudinary debe ser el código del producto (ej: BG001, BG002).
// La carpeta visual donde estén guardadas en Cloudinary no afecta al catálogo.

// "Sello" de caché basado en el día: cambia automáticamente cada jornada, de modo que
// si reemplazás o borrás una foto, al día siguiente el navegador la recarga sí o sí.
// Como es parte de la RUTA (no un ?query), no interfiere con las transformaciones.
const SELLO_CACHE = (() => {
  const hoy = new Date();
  return `${hoy.getFullYear()}${String(hoy.getMonth() + 1).padStart(2, '0')}${String(hoy.getDate()).padStart(2, '0')}`;
})();

// Genera la URL de la imagen del producto a partir del código
const obtenerUrlImagen = (codigo, nombre) => {
  if (!codigo) return `https://via.placeholder.com/400/1e2a6e/ffffff?text=${encodeURIComponent((nombre || '').substring(0, 20))}`;
  // Transformaciones (foto completa sin recortar, centrada en cuadro con fondo blanco):
  //   w_400,h_400  -> cuadro cuadrado
  //   c_pad        -> mete la foto ENTERA sin cortar nada
  //   b_white      -> rellena el espacio sobrante con fondo blanco
  //   q_auto,f_auto -> calidad y formato óptimos
  // El sello de caché va como una transformación más (no como ?query) para no romper la transformación.
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/w_400,h_400,c_pad,b_white,q_auto,f_auto/v${SELLO_CACHE}/${codigo}`;
};

// Genera el nombre de archivo del logo a partir de un texto (marca o sub-marca)
// "ALF GULA" -> "marca_alf_gula"
const slugLogo = (texto) => {
  if (!texto) return null;
  return 'marca_' + String(texto)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[´`'']/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
};

// Sub-marcas de Arcor: si la marca es ARCOR/ARCOR 2 y la descripción menciona
// una de estas, usamos el logo de la sub-marca en vez del de Arcor.
// Cada entrada: [regex que busca en la descripción, nombre de archivo del logo]
const SUBMARCAS_ARCOR = [
  [/\bALKA\b/i,   'marca_alka'],
  [/\bMISKY\b/i,  'marca_misky'],
  [/\bSUGUS\b/i,  'marca_sugus'],
  [/\bLIA\b|\bLÍA\b/i, 'marca_lia'],   // Lía con y sin acento
  [/\bHAMLET\b/i, 'marca_hamlet'],
  [/\bSAPITO\b/i, 'marca_sapito'],
];

// Decide el nombre de archivo del logo para un producto (marca + descripción).
const nombreLogoProducto = (marca, descripcion) => {
  const m = String(marca || '').toUpperCase();
  const desc = String(descripcion || '');
  // Si es Arcor, revisar sub-marcas
  if (m === 'ARCOR' || m === 'ARCOR 2' || m.startsWith('ARCOR')) {
    for (const [re, archivo] of SUBMARCAS_ARCOR) {
      if (re.test(desc)) return archivo;
    }
  }
  return slugLogo(marca);
};

// URL del logo en Cloudinary.
//  e_trim: recorta bordes sobrantes de color uniforme (arregla Terepín, etc.)
//  c_pad + b_transparent: mete el logo entero en un cuadro con fondo transparente
//  Los chicos se ven mejor porque el trim saca el espacio vacío alrededor.
const urlLogo = (nombreArchivo) => {
  if (!nombreArchivo) return null;
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/e_trim/w_240,h_240,c_pad,b_transparent,q_auto,f_auto/v${SELLO_CACHE}/${nombreArchivo}`;
};

// Para lugares donde solo hay marca (desplegable, barra de carga)
const obtenerUrlLogoMarca = (marca) => urlLogo(slugLogo(marca));
// Para la tarjeta de producto (considera sub-marcas de Arcor)
const obtenerUrlLogoProducto = (marca, descripcion) => urlLogo(nombreLogoProducto(marca, descripcion));

// Detectar categoría especial según palabras clave en la descripción
const detectarCategoriaEspecial = (descripcion, marca) => {
  const desc = (descripcion || '').toUpperCase();

  // Categorías por PREFIJO en la descripción (los pone Manuel en Flexxus).
  // El orden importa: la primera que coincida gana.
  // Se busca el código como palabra separada (con límites), para evitar
  // que un código matchee dentro de otra palabra.
  const reglas = [
    { codigo: 'AFJ',    categoria: 'Alfajores' },
    { codigo: 'FIDEO',  categoria: 'Fideos' },
    { codigo: 'CHOC',   categoria: 'Chocolates' },
    { codigo: 'BMB',    categoria: 'Bombones' },
    { codigo: 'CRM',    categoria: 'Caramelos' },
    { codigo: 'CTN',    categoria: 'Chupetines' },
    { codigo: 'TRTA',   categoria: 'Tortas' },
    { codigo: 'FSTA',   categoria: 'Fiesta 🎅' },
    { codigo: 'SNK',    categoria: 'Snacks' },
    { codigo: 'CLQ',    categoria: 'Apto celíacos sin TACC' },
    { codigo: 'GLSN',   categoria: 'Golosinas' },
    { codigo: 'GRANEL', categoria: 'Granel' },
    { codigo: 'PLLS',   categoria: 'Pastillas' },
    { codigo: 'TST',    categoria: 'Tostadas' },
    { codigo: 'MRG',    categoria: 'Merengues' },
    { codigo: 'CRLS',   categoria: 'Cereales' },
    { codigo: 'DTC',    categoria: 'Dietéticas' },
    { codigo: 'OTRO',   categoria: 'Almacen' },
  ];

  for (const regla of reglas) {
    // \\b = límite de palabra, para que el código esté aislado
    const patron = new RegExp('\\b' + regla.codigo + '\\b');
    if (patron.test(desc)) return regla.categoria;
  }
  return 'Otros';
};

// Banda separadora que va arriba de cada grupo de marca.
// Muestra el logo (si existe) Y el nombre al lado.
function BandaMarca({ marca }) {
  const [falla, setFalla] = useState(false);
  const url = obtenerUrlLogoMarca(marca);
  const hayLogo = marca && url && !falla;
  return (
    <div className="flex items-center gap-3">
      {hayLogo && (
        <img src={url} alt={marca} title={marca} style={{ height: 44, maxWidth: 160, objectFit: 'contain' }} onError={() => setFalla(true)} />
      )}
      <span className="azul-marca text-xl font-black uppercase tracking-tight" style={{ color: COLORS.azulTexto, fontFamily: 'Impact, "Arial Black", sans-serif' }}>{marca}</span>
    </div>
  );
}

// Celda de relleno con el logo grande de la marca. Ocupa las celdas vacías
// que quedan en la última fila (huecoDesktop = cuántas columnas libres hay en
// una grilla de 5). Cuanto más grande el hueco, más grande el logo.
function LogoRelleno({ marca, huecoDesktop }) {
  const [falla, setFalla] = useState(false);
  const url = obtenerUrlLogoMarca(marca);
  const span = Math.min(Math.max(huecoDesktop, 1), 5);
  // Tamaño del logo según cuántas celdas ocupe
  const maxH = span >= 4 ? 150 : span === 3 ? 130 : span === 2 ? 110 : 90;
  return (
    <div
      className="relleno-marca flex items-center justify-center p-4 rounded-xl"
      style={{ backgroundColor: '#f8fafc', gridColumn: `span ${span} / span ${span}` }}
    >
      {(!marca || !url || falla)
        ? <span className="azul-marca font-black uppercase text-center opacity-40" style={{ color: COLORS.azulTexto, fontSize: span >= 3 ? 28 : 20 }}>{marca}</span>
        : <img src={url} alt={marca} title={marca} style={{ maxHeight: maxH, maxWidth: '90%', objectFit: 'contain', opacity: 0.92 }} onError={() => setFalla(true)} />
      }
    </div>
  );
}

// Muestra el logo de la marca si existe en Cloudinary; si no, muestra el texto.
// tamaño: 'chico' (desplegable) | 'tarjeta' (card de producto)
// descripcion: opcional, para detectar sub-marcas de Arcor (Alka, Misky, etc.)
function LogoMarca({ marca, descripcion, tamano = 'tarjeta', fallbackTexto = true }) {
  const [falla, setFalla] = useState(false);
  const url = descripcion != null
    ? obtenerUrlLogoProducto(marca, descripcion)
    : obtenerUrlLogoMarca(marca);

  // Si no hay marca o el logo falló, mostramos el texto (o nada)
  if (!marca || !url || falla) {
    if (!fallbackTexto) return null;
    const cls = tamano === 'chico'
      ? 'text-sm text-gray-700'
      : 'text-xs font-bold uppercase tracking-wide';
    const estilo = tamano === 'chico' ? {} : { color: COLORS.azulTexto };
    return <span className={cls} style={estilo}>{marca}</span>;
  }

  const altura = tamano === 'chico' ? 26 : 42;
  return (
    <img
      src={url}
      alt={marca}
      title={marca}
      style={{ height: altura, maxWidth: tamano === 'chico' ? 100 : 150, objectFit: 'contain', display: 'block' }}
      onError={() => setFalla(true)}
    />
  );
}

// Componente del logo
function LogoSanRas({ size = 'normal' }) {
  const dimensions = size === 'grande' 
    ? { maxWidth: '280px', maxHeight: '180px', minHeight: '120px' } 
    : { maxWidth: '110px', maxHeight: '60px', minHeight: '40px' };
  return (
    <img 
      src={LOGO_URL} 
      alt="Distribuidora San-Ras SA"
      style={{ ...dimensions, objectFit: 'contain', width: 'auto' }}
    />
  );
}

// Productos de ejemplo
const productosEjemplo = [
  { id: 1, nombre: 'Aceite Girasol 1.5L', categoria: 'Aceites', codigo: 'ACE001', marca: '', imagen: obtenerUrlImagen('ACE001', 'Aceite Girasol 1.5L'), porBulto: true, unidadesPorBulto: 12, precios: { 1: 2650, 2: 2780, 3: 2680, 4: 2950, 5: 2580 } },
  { id: 2, nombre: 'Arroz Largo Fino 1kg', categoria: 'Arroz', codigo: 'ARR001', marca: '', imagen: obtenerUrlImagen('ARR001', 'Arroz Largo Fino 1kg'), porBulto: true, unidadesPorBulto: 10, precios: { 1: 1280, 2: 1350, 3: 1290, 4: 1480, 5: 1240 } },
  { id: 3, nombre: 'Fideos Spaghetti 500g', categoria: 'Fideos', codigo: 'FID001', marca: '', imagen: obtenerUrlImagen('FID001', 'Fideos Spaghetti 500g'), porBulto: false, precios: { 1: 850, 2: 920, 3: 870, 4: 1050, 5: 820 } },
];

const clientesEjemplo = [
  { numero: '1001', clave: '1234', nombre: 'Supermercado Lin', lista: 1, ciudad: 'Bahía Blanca' },
  { numero: '2001', clave: '1234', nombre: 'Kiosco El Sol', lista: 2, ciudad: 'Punta Alta' },
  { numero: '3001', clave: '1234', nombre: 'Hipermercado Norte', lista: 3, ciudad: 'Médanos' },
  { numero: '5001', clave: '1234', nombre: 'Juan Pérez (Revendedor)', lista: 5, ciudad: 'Tornquist' },
];

const NOMBRES_LISTAS = {
  1: 'Lista 1 - Supermercados',
  2: 'Lista 2 - Comercios',
  3: 'Lista 3 - Hipermercados',
  5: 'Lista 5 - Revendedores',
};

const WHATSAPP_DISTRIBUIDORA = '5492915752165';
const TELEFONO_DISTRIBUIDORA_VISIBLE = '291 575-2165';
const ENVIO_WHATSAPP_ACTIVO = false; // Cambiar a true cuando esté listo

// Ciudades habilitadas para envío a domicilio (sin costo)
const CIUDADES_CON_ENVIO = ['Bahía Blanca', 'Punta Alta', 'Médanos'];

// Determina si un cliente puede elegir entre retirar o envío.
// El backend ya calcula 'puedeEnvio' (regla por lista 1/2/3 + excepciones que
// el admin carga en el panel). Si por algún motivo no viene, caemos a la lista.
const puedeElegirEntrega = (cliente) => {
  if (!cliente) return false;
  if (typeof cliente.puedeEnvio === 'boolean') return cliente.puedeEnvio;
  return [1, 2, 3].includes(cliente.lista);
};

// Componente del control de cantidad con flujo: Agregar → Input + Tilde → Lápiz para editar
function ControlCantidad({ producto, modoActual, cantidadActual, onAgregar, onEstablecerCantidad, onQuitar, claveCar }) {
  const [estado, setEstado] = useState('inicial'); // 'inicial' | 'editando' | 'confirmado'
  const [cantidadTemp, setCantidadTemp] = useState('1');
  const inputRef = useRef(null);

  // Si la cantidad cambia desde fuera (ej: desde el carrito), sincronizar
  useEffect(() => {
    if (cantidadActual > 0 && estado === 'inicial') {
      setEstado('confirmado');
    }
    if (cantidadActual === 0 && estado === 'confirmado') {
      setEstado('inicial');
    }
  }, [cantidadActual]);

  const iniciarAgregar = () => {
    setCantidadTemp('1');
    setEstado('editando');
    setTimeout(() => inputRef.current?.focus(), 50);
    setTimeout(() => inputRef.current?.select(), 80);
  };

  const confirmar = () => {
    const cant = parseInt(cantidadTemp) || 0;
    if (cant <= 0) {
      setEstado('inicial');
      onEstablecerCantidad(producto, modoActual, 0);
      return;
    }
    onEstablecerCantidad(producto, modoActual, cant);
    setEstado('confirmado');
  };

  const editarDeNuevo = () => {
    setCantidadTemp(String(cantidadActual));
    setEstado('editando');
    setTimeout(() => inputRef.current?.focus(), 50);
    setTimeout(() => inputRef.current?.select(), 80);
  };

  const eliminar = () => {
    onEstablecerCantidad(producto, modoActual, 0);
    setEstado('inicial');
  };

  if (estado === 'inicial') {
    return (
      <button
        onClick={iniciarAgregar}
        className="w-full text-white py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-1 transition-colors"
        style={{ backgroundColor: COLORS.azul }}
      >
        <Plus className="w-4 h-4" />Agregar
      </button>
    );
  }

  if (estado === 'editando') {
    return (
      <div className="flex items-center gap-1">
        <input
          ref={inputRef}
          type="number"
          min="1"
          value={cantidadTemp}
          onChange={(e) => setCantidadTemp(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') confirmar();
            if (e.key === 'Escape') {
              if (cantidadActual > 0) setEstado('confirmado');
              else setEstado('inicial');
            }
          }}
          className="flex-1 min-w-0 font-black text-center border-2 rounded-lg py-1.5 text-sm focus:outline-none"
          style={{ color: COLORS.azulTexto, borderColor: COLORS.azul }}
          placeholder="Cant."
        />
        <button
          onClick={confirmar}
          className="text-white p-1.5 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: '#16a34a' }}
          title="Confirmar"
        >
          <Check className="w-5 h-5" />
        </button>
      </div>
    );
  }

  // estado === 'confirmado'
  return (
    <div className="flex items-center gap-1">
      <div
        className="flex-1 min-w-0 font-black text-center py-1.5 text-sm rounded-lg flex items-center justify-center gap-1"
        style={{ backgroundColor: COLORS.grisClaro, color: COLORS.azulTexto }}
      >
        <Check className="w-4 h-4" style={{ color: '#16a34a' }} />
        {cantidadActual} {modoActual === 'bulto' ? 'B' : 'U'}
      </div>
      <button
        onClick={editarDeNuevo}
        className="p-1.5 rounded-lg flex items-center justify-center text-white"
        style={{ backgroundColor: COLORS.azul }}
        title="Editar cantidad"
      >
        <Pencil className="w-4 h-4" />
      </button>
      <button
        onClick={eliminar}
        className="p-1.5 rounded-lg flex items-center justify-center text-white"
        style={{ backgroundColor: '#dc2626' }}
        title="Quitar del pedido"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

// ============ PANTALLA DE LOGIN ============
// --- Google Places: carga del script (una sola vez para toda la página) ---
// Devuelve una promesa que se resuelve cuando la librería 'places' está lista.
let _googleMapsPromise = null;

// Instala el "bootstrap loader" oficial de Google (deja disponible
// window.google.maps.importLibrary). Es el método vigente; el script
// viejo (maps/api/js?libraries=places) daba 404. Se instala una sola vez.
function _instalarBootstrapGoogle() {
  if (window.google && window.google.maps && window.google.maps.importLibrary) return;
  ((g) => {
    let h, a, k, p = "The Google Maps JavaScript API", c = "google", l = "importLibrary", q = "__ib__",
      m = document, b = window;
    b = b[c] || (b[c] = {});
    const d = b.maps || (b.maps = {}), r = new Set(), e = new URLSearchParams(),
      u = () => h || (h = new Promise(async (f, n) => {
        await (a = m.createElement("script"));
        e.set("libraries", [...r] + "");
        for (k in g) e.set(k.replace(/[A-Z]/g, (t) => "_" + t[0].toLowerCase()), g[k]);
        e.set("callback", c + ".maps." + q);
        a.src = `https://maps.${c}apis.com/maps/api/js?` + e;
        d[q] = f;
        a.onerror = () => (h = n(Error(p + " could not load.")));
        a.nonce = m.querySelector("script[nonce]")?.nonce || "";
        m.head.append(a);
      }));
    d[l] ? console.warn(p + " only loads once. Ignoring:", g) : (d[l] = (f, ...n) => r.add(f) && u().then(() => d[l](f, ...n)));
  })({
    key: GOOGLE_MAPS_API_KEY,
    v: "weekly",
    language: "es",
    region: "AR",
  });
}

// Devuelve una promesa que se resuelve cuando la librería 'places' está lista.
function cargarGoogleMaps() {
  if (!GOOGLE_MAPS_API_KEY) return Promise.reject(new Error('sin_api_key'));
  if (typeof window === 'undefined') return Promise.reject(new Error('sin_window'));
  // Ya cargado y listo
  if (window.google && window.google.maps && window.google.maps.places && window.google.maps.places.Autocomplete) {
    return Promise.resolve(window.google.maps);
  }
  if (_googleMapsPromise) return _googleMapsPromise;

  _googleMapsPromise = new Promise((resolve, reject) => {
    try {
      _instalarBootstrapGoogle();
      window.google.maps.importLibrary('places')
        .then(() => resolve(window.google.maps))
        .catch(reject);
    } catch (e) { reject(e); }
  });
  return _googleMapsPromise;
}

// Saca acentos y pasa a minúsculas, para comparar nombres de provincia.
function _normalizar(txt) {
  return (txt || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/provincia de /g, '')
    .trim();
}

// Convierte el nombre de provincia que da Google al nombre EXACTO de PROVINCIAS_AR.
// Si no encuentra coincidencia, devuelve '' (el cliente la elige a mano).
function matchProvincia(nombreGoogle) {
  const n = _normalizar(nombreGoogle);
  if (!n) return '';
  // Casos especiales / alias que Google usa distinto a nuestra lista
  const alias = {
    'ciudad autonoma de buenos aires': 'CABA',
    'buenos aires f.d.': 'CABA',
    'capital federal': 'CABA',
    'tierra del fuego, antartida e islas del atlantico sur': 'Tierra del Fuego',
  };
  if (alias[n]) return alias[n];
  const encontrada = PROVINCIAS_AR.find(p => _normalizar(p) === n);
  return encontrada || '';
}

const PROVINCIAS_AR = [
  'Buenos Aires', 'CABA', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes',
  'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones',
  'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe',
  'Santiago del Estero', 'Tierra del Fuego', 'Tucumán'
];

function PantallaLogin({ onLogin }) {
  // modo: 'inicio' | 'login' | 'registro' | 'recuperar'
  const [modo, setModo] = useState('inicio');
  const [codigo, setCodigo] = useState('');
  const [password, setPassword] = useState('');
  const [cuit, setCuit] = useState('');
  const [password2, setPassword2] = useState('');
  const [direccion, setDireccion] = useState('');
  const [provincia, setProvincia] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  // Autocompletado de dirección (Google Places). Si no carga, se usa input común.
  const direccionInputRef = useRef(null);
  const autocompleteRef = useRef(null);
  const [googleListo, setGoogleListo] = useState(false);
  // Carga manual: si el cliente no encuentra su dirección en el autocompletado,
  // desbloquea provincia (desplegable) + localidad + dirección para escribir a mano.
  const [modoManual, setModoManual] = useState(false);

  // Arma el autocompletado de Google en el campo dirección cuando se entra a "registro".
  useEffect(() => {
    if (modo !== 'registro') return;
    if (!GOOGLE_MAPS_API_KEY) return;
    let cancelado = false;

    cargarGoogleMaps().then((maps) => {
      if (cancelado || !direccionInputRef.current) return;
      // Evitar armarlo dos veces sobre el mismo input
      if (autocompleteRef.current) { setGoogleListo(true); return; }
      try {
        const ac = new maps.places.Autocomplete(direccionInputRef.current, {
          componentRestrictions: { country: 'ar' },   // solo Argentina
          fields: ['address_components', 'formatted_address'],
          types: ['address'],
        });
        autocompleteRef.current = ac;
        ac.addListener('place_changed', () => {
          const place = ac.getPlace();
          if (!place || !place.address_components) return;
          let calle = '', numero = '', loc = '', prov = '';
          for (const comp of place.address_components) {
            const t = comp.types;
            if (t.includes('route')) calle = comp.long_name;
            else if (t.includes('street_number')) numero = comp.long_name;
            else if (t.includes('locality')) loc = comp.long_name;
            else if (!loc && t.includes('administrative_area_level_2')) loc = comp.long_name;
            else if (t.includes('administrative_area_level_1')) prov = comp.long_name;
          }
          const dir = [calle, numero].filter(Boolean).join(' ').trim();
          if (dir) setDireccion(dir);
          else if (place.formatted_address) setDireccion(place.formatted_address);
          if (loc) setLocalidad(loc);
          const provMatch = matchProvincia(prov);
          if (provMatch) {
            setProvincia(provMatch);
          } else {
            // Google no devolvió una provincia que coincida con nuestra lista:
            // desbloqueamos para que el cliente la elija a mano y no quede trabado.
            setModoManual(true);
          }
        });
        setGoogleListo(true);
      } catch (e) {
        setGoogleListo(false);
      }
    }).catch(() => { if (!cancelado) setGoogleListo(false); });

    return () => { cancelado = true; };
  }, [modo]);

  const limpiar = () => { setError(''); setPassword(''); setPassword2(''); setCuit(''); setDireccion(''); setProvincia(''); setLocalidad(''); setModoManual(false); if (autocompleteRef.current) { autocompleteRef.current = null; } };

  // --- LOGIN (código + contraseña) ---
  const hacerLogin = async () => {
    setError('');
    if (!codigo.trim() || !password) { setError('Completá tu código y contraseña.'); return; }
    setCargando(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigoCliente: codigo.trim(), password })
      });
      const data = await r.json();
      if (data.ok) {
        onLogin({ tipo: 'cliente', token: data.token, ...data.cliente });
      } else if (data.motivo === 'no_registrado') {
        setError('Todavía no tenés cuenta. Registrate para crear tu contraseña.');
        setModo('registro');
      } else {
        setError(data.motivo || 'No se pudo ingresar.');
      }
    } catch (e) {
      setError('No se pudo conectar. Revisá tu internet e intentá de nuevo.');
    } finally { setCargando(false); }
  };

  // --- REGISTRO (código + CUIT + dirección + contraseña) ---
  const hacerRegistro = async () => {
    setError('');
    if (!codigo.trim() || !cuit.trim()) { setError('Completá tu código de cliente y CUIT.'); return; }
    if (modo === 'registro') {
      // Con autocompletado activo (y sin carga manual), provincia y localidad
      // solo se llenan eligiendo una dirección de la lista de Google.
      if (googleListo && !modoManual && (!provincia.trim() || !localidad.trim())) {
        setError('Elegí tu dirección de la lista. Si no aparece, tocá "No encuentro mi dirección".');
        return;
      }
      if (!provincia.trim()) { setError('Elegí tu provincia.'); return; }
      if (!localidad.trim()) { setError('Ingresá tu localidad.'); return; }
      if (!direccion.trim()) { setError('Ingresá la dirección de tu comercio.'); return; }
    }
    if (password.length < 4) { setError('La contraseña debe tener al menos 4 caracteres.'); return; }
    if (password !== password2) { setError('Las contraseñas no coinciden.'); return; }
    setCargando(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/registro`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigoCliente: codigo.trim(), cuit: cuit.trim(), password,
          direccion: direccion.trim(), provincia: provincia.trim(), localidad: localidad.trim()
        })
      });
      const data = await r.json();
      if (data.ok) {
        onLogin({ tipo: 'cliente', token: data.token, ...data.cliente });
      } else {
        setError(data.motivo || 'No se pudo registrar.');
      }
    } catch (e) {
      setError('No se pudo conectar. Revisá tu internet e intentá de nuevo.');
    } finally { setCargando(false); }
  };

  // --- RECUPERAR (mismo que registro: código+CUIT y nueva contraseña) ---
  const hacerRecuperar = hacerRegistro;

  const inputCls = "w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-600";

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: `linear-gradient(135deg, ${COLORS.azul} 0%, ${COLORS.azulOscuro} 100%)` }}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
        <div className="text-center mb-6 flex flex-col items-center">
          <LogoSanRas size="grande" />
        </div>

        {/* INICIO: elegir entre ingresar o previsualizar */}
        {modo === 'inicio' && (
          <div className="space-y-3">
            <div className="text-xs text-center text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2 mb-1">
              Catálogo mayorista, exclusivo para comercios. No realizamos ventas a consumidor final.
            </div>
            <p className="text-center text-gray-600 mb-4">¿Cómo querés ingresar?</p>
            <button onClick={() => { limpiar(); setModo('login'); }}
              className="w-full py-4 rounded-xl text-white font-bold flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: COLORS.azul }}>
              <Users className="w-5 h-5" /> Ingresar con mi cuenta
            </button>
            <button onClick={() => onLogin({ tipo: 'preview', nombre: 'Previsualización', lista: 0 })}
              className="w-full py-4 rounded-xl border-2 font-bold flex items-center justify-center gap-2 transition-colors hover:bg-gray-50"
              style={{ borderColor: COLORS.azul, color: COLORS.azulTexto }}>
              <ShoppingCart className="w-5 h-5" /> Previsualizar catálogo
            </button>
            <p className="text-xs text-center text-gray-500 mt-2">
              La previsualización muestra los productos sin precios.
            </p>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-gray-700 leading-relaxed">
                <strong style={{ color: COLORS.azulTexto }}>¿Tenés autoservicio, almacén, kiosco o sos revendedor?</strong><br/>
                Si todavía no tenés número de cliente, comunicate al{' '}
                <a href={`https://wa.me/${WHATSAPP_DISTRIBUIDORA}`} target="_blank" rel="noopener noreferrer" className="font-bold underline" style={{ color: COLORS.azulTexto }}>
                  {TELEFONO_DISTRIBUIDORA_VISIBLE}
                </a>{' '}para habilitarlo.
              </p>
            </div>
          </div>
        )}

        {/* LOGIN */}
        {modo === 'login' && (
          <div className="space-y-3">
            <h3 className="text-center font-bold text-gray-700 mb-2">Ingresá con tu cuenta</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Código de cliente</label>
              <input type="text" value={codigo} onChange={(e) => setCodigo(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && hacerLogin()} placeholder="Ej: 82" className={inputCls} autoFocus />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && hacerLogin()} placeholder="••••" className={inputCls} />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}

            <button onClick={hacerLogin} disabled={cargando}
              className="w-full py-3 rounded-xl text-white font-bold transition-transform hover:scale-[1.02] disabled:opacity-60"
              style={{ backgroundColor: COLORS.azul }}>
              {cargando ? 'Ingresando…' : 'Ingresar'}
            </button>

            <div className="flex justify-between text-sm">
              <button onClick={() => { limpiar(); setModo('registro'); }} className="font-semibold hover:underline" style={{ color: COLORS.azulTexto }}>
                Registrarme
              </button>
              <button onClick={() => { limpiar(); setModo('recuperar'); }} className="text-gray-500 hover:underline">
                Olvidé mi contraseña
              </button>
            </div>
            <button onClick={() => { limpiar(); setModo('inicio'); }} className="w-full py-2 text-gray-500 text-sm hover:text-gray-700">← Volver</button>
          </div>
        )}

        {/* REGISTRO y RECUPERAR comparten formulario */}
        {(modo === 'registro' || modo === 'recuperar') && (
          <div className="space-y-3">
            <h3 className="text-center font-bold text-gray-700 mb-1">
              {modo === 'registro' ? 'Crear mi cuenta' : 'Recuperar contraseña'}
            </h3>
            <p className="text-xs text-center text-gray-500 mb-2">
              {modo === 'registro'
                ? 'Validamos tu código y CUIT con la distribuidora.'
                : 'Ingresá tu código y CUIT para crear una nueva contraseña.'}
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Código de cliente</label>
              <input type="text" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ej: 82" className={inputCls} autoFocus />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CUIT (sin guiones)</label>
              <input type="text" value={cuit} onChange={(e) => setCuit(e.target.value)} placeholder="Ej: 20954543057" className={inputCls} />
            </div>
            {modo === 'registro' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Provincia</label>
                <select
                  value={provincia}
                  onChange={(e) => setProvincia(e.target.value)}
                  disabled={googleListo && !modoManual}
                  className={inputCls + ((googleListo && !modoManual) ? ' bg-gray-100 text-gray-500 cursor-not-allowed' : '')}
                >
                  <option value="">{(googleListo && !modoManual) ? 'Se completa con la dirección' : 'Elegí tu provincia…'}</option>
                  {PROVINCIAS_AR.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            )}
            {modo === 'registro' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Localidad</label>
                <input
                  type="text"
                  value={localidad}
                  onChange={(e) => setLocalidad(e.target.value)}
                  readOnly={googleListo && !modoManual}
                  placeholder={(googleListo && !modoManual) ? 'Se completa con la dirección' : 'Ej: Bahía Blanca'}
                  className={inputCls + ((googleListo && !modoManual) ? ' bg-gray-100 text-gray-500 cursor-not-allowed' : '')}
                />
              </div>
            )}
            {modo === 'registro' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección de tu comercio</label>
                <input ref={direccionInputRef} type="text" value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder={modoManual ? 'Calle y número' : 'Empezá a escribir la calle…'} className={inputCls} autoComplete="off" />
                {googleListo && !modoManual && (
                  <p className="text-xs text-gray-400 mt-1">
                    Elegí tu dirección de la lista.{' '}
                    <button
                      type="button"
                      onClick={() => { setModoManual(true); setProvincia(''); setLocalidad(''); setDireccion(''); if (autocompleteRef.current) { autocompleteRef.current = null; } }}
                      className="text-blue-600 hover:underline"
                    >
                      No encuentro mi dirección
                    </button>
                  </p>
                )}
                {googleListo && modoManual && (
                  <p className="text-xs text-gray-400 mt-1">
                    Cargando a mano.{' '}
                    <button
                      type="button"
                      onClick={() => { setModoManual(false); setProvincia(''); setLocalidad(''); setDireccion(''); }}
                      className="text-blue-600 hover:underline"
                    >
                      Volver al buscador
                    </button>
                  </p>
                )}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {modo === 'registro' ? 'Creá una contraseña' : 'Nueva contraseña'}
              </label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 4 caracteres" className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Repetí la contraseña</label>
              <input type="password" value={password2} onChange={(e) => setPassword2(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (modo === 'registro' ? hacerRegistro() : hacerRecuperar())} placeholder="••••" className={inputCls} />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </div>
            )}

            <button onClick={modo === 'registro' ? hacerRegistro : hacerRecuperar} disabled={cargando}
              className="w-full py-3 rounded-xl text-white font-bold transition-transform hover:scale-[1.02] disabled:opacity-60"
              style={{ backgroundColor: COLORS.azul }}>
              {cargando ? 'Procesando…' : (modo === 'registro' ? 'Crear cuenta' : 'Guardar nueva contraseña')}
            </button>
            <button onClick={() => { limpiar(); setModo('login'); }} className="w-full py-2 text-gray-500 text-sm hover:text-gray-700">← Volver al ingreso</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ PANTALLA DE CARGA (camión: galpón → comercio) ============
function PantallaCarga({ progreso, logoUrl, logosMarcas }) {
  const pct = Math.min(Math.max(progreso, 0), 100);

  // Frases que van rotando mientras carga (dan sensación de trabajo real).
  // La última queda fija (no vuelve a empezar) para cerrar prolijo.
  const FRASES = [
    'Preparando tu pedido…',
    'Verificando lista de precios…',
    'Calculando el stock actual…',
    'Actualizando el catálogo…',
    'Ordenando los productos por marca…',
    'Cargando las imágenes…',
    'Revisando disponibilidad…',
    'Ya está casi todo listo…'
  ];
  const [fraseIdx, setFraseIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      setFraseIdx(i => (i < FRASES.length - 1 ? i + 1 : i)); // se queda en la última
    }, 2600);
    return () => clearInterval(t);
  }, []);

  const IMG_GALPON   = 'https://res.cloudinary.com/dijfepcwx/image/upload/e_background_removal/v1786811789/Galpon_animado_distribuidora.png';
  const IMG_COMERCIO = 'https://res.cloudinary.com/dijfepcwx/image/upload/e_background_removal/v1786811792/Comercio_animado.png';
  const IMG_CAMION   = 'https://res.cloudinary.com/dijfepcwx/image/upload/v1786823128/Logo_camioneta_no_fon_dp.png';

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100, overflow: 'hidden',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(180deg, #8fd3f4 0%, #b8e4f7 45%, #dff2fb 100%)'
    }}>
      {/* keyframes de la animación */}
      <style>{`
        @keyframes sr-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
        @keyframes sr-cloud { 0% { transform: translateX(0) } 100% { transform: translateX(40px) } }
        @keyframes sr-dash { to { background-position: -68px 0 } }
        @keyframes sr-fade { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
        @keyframes sr-marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
      `}</style>

      {/* Sol */}
      <div style={{
        position: 'absolute', top: '8%', right: '14%', width: 70, height: 70, borderRadius: '50%',
        background: 'radial-gradient(circle, #fff3b0 0%, #ffe066 60%, rgba(255,224,102,0) 72%)'
      }} />
      {/* Nubes suaves */}
      <div style={{ position: 'absolute', top: '14%', left: '12%', animation: 'sr-cloud 9s ease-in-out infinite alternate' }}>
        <Nube />
      </div>
      <div style={{ position: 'absolute', top: '24%', left: '62%', transform: 'scale(0.7)', opacity: 0.85, animation: 'sr-cloud 11s ease-in-out infinite alternate' }}>
        <Nube />
      </div>

      {/* Tarjeta central con la escena */}
      <div style={{ animation: 'sr-fade 0.5s ease-out', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        {/* Logo */}
        <img src={logoUrl} alt="Distribuidora San-Ras"
          style={{ width: 138, maxWidth: '48%', borderRadius: 18, marginBottom: 18, boxShadow: '0 10px 34px rgba(10,42,94,0.22)' }} />

        <div style={{ color: '#0a2a5e', fontSize: 19, fontWeight: 800, letterSpacing: 0.2, marginBottom: 30, minHeight: 26, transition: 'opacity 0.3s' }}>
          {FRASES[fraseIdx]}
        </div>

        {/* Escena */}
        <div style={{ width: 'min(560px, 94vw)', position: 'relative', height: 168 }}>

          {/* Pasto/suelo detrás de la calle */}
          <div style={{
            position: 'absolute', left: 0, right: 0, bottom: 0, height: 96,
            background: 'linear-gradient(180deg, #cdeeb0 0%, #a9df86 100%)', borderRadius: 12
          }} />

          {/* Galpón (origen) — apoyado sobre el pasto */}
          <img src={IMG_GALPON} alt="galpón"
            style={{ position: 'absolute', left: '1%', bottom: 58, width: 118, height: 'auto', zIndex: 3,
                     filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.18))' }} />

          {/* Comercio (destino) */}
          <img src={IMG_COMERCIO} alt="comercio"
            style={{ position: 'absolute', right: '1%', bottom: 58, width: 118, height: 'auto', zIndex: 3,
                     filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.18))' }} />

          {/* La calle */}
          <div style={{
            position: 'absolute', left: 0, right: 0, bottom: 0, height: 52,
            background: 'linear-gradient(180deg, #4a4f57 0%, #33373e 100%)',
            borderTop: '3px solid #2a2d33', borderRadius: '4px 4px 10px 10px', zIndex: 2,
            boxShadow: 'inset 0 6px 12px rgba(0,0,0,0.25)'
          }}>
            {/* Línea discontinua animada */}
            <div style={{
              position: 'absolute', top: '50%', left: 0, right: 0, height: 4, transform: 'translateY(-50%)',
              backgroundImage: 'repeating-linear-gradient(90deg, #ffd54f 0 26px, transparent 26px 42px)',
              backgroundSize: '68px 4px', animation: 'sr-dash 0.7s linear infinite'
            }} />
          </div>

          {/* Camión sobre la calle (con leve rebote). Va del 6% al 78%. */}
          <div style={{
            position: 'absolute', bottom: 30, left: `calc(${6 + pct * 0.72}% - 34px)`, zIndex: 4,
            transition: 'left 0.35s cubic-bezier(.25,.8,.5,1)'
          }}>
            <img src={IMG_CAMION} alt="camión"
              style={{ width: 88, height: 'auto', display: 'block',
                       animation: 'sr-bob 0.6s ease-in-out infinite',
                       filter: 'drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 5px 5px rgba(0,0,0,0.3))' }} />
          </div>
        </div>

        {/* Barra de progreso */}
        <div style={{ width: 'min(560px, 94vw)', marginTop: 30 }}>
          <div style={{ height: 8, borderRadius: 8, background: 'rgba(10,42,94,0.14)', overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${pct}%`, borderRadius: 8,
              background: 'linear-gradient(90deg, #2f6fd0, #0a2a5e)',
              transition: 'width 0.35s ease-out'
            }} />
          </div>
          <div style={{ textAlign: 'center', color: '#0a2a5e', fontSize: 14, fontWeight: 800, marginTop: 10 }}>
            {Math.round(pct)}%
          </div>
        </div>

        {/* Franja de logos de marcas desfilando */}
        {logosMarcas && logosMarcas.length > 0 && (
          <div style={{ width: 'min(560px, 94vw)', marginTop: 24, overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)' }}>
            <div style={{ display: 'flex', gap: 28, alignItems: 'center', animation: 'sr-marquee 18s linear infinite', width: 'max-content' }}>
              {[...logosMarcas, ...logosMarcas].map((url, i) => (
                <img key={i} src={url} alt="" style={{ height: 44, objectFit: 'contain', opacity: 0.95 }}
                     onError={(e) => { e.target.style.display = 'none'; }} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Nubecita decorativa
function Nube() {
  return (
    <div style={{ position: 'relative', width: 70, height: 26 }}>
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: 70, height: 18, background: '#fff', borderRadius: 20, opacity: 0.9 }} />
      <div style={{ position: 'absolute', bottom: 8, left: 14, width: 26, height: 26, background: '#fff', borderRadius: '50%', opacity: 0.9 }} />
      <div style={{ position: 'absolute', bottom: 6, left: 34, width: 22, height: 22, background: '#fff', borderRadius: '50%', opacity: 0.9 }} />
    </div>
  );
}

// ============ CALENDARIO DE RETIRO ============
// Muestra un mes con los días. Deshabilita: hoy y días pasados, domingos y feriados.
// seleccionado / onSeleccionar usan formato 'YYYY-MM-DD'.
function CalendarioRetiro({ feriados, seleccionado, onSeleccionar }) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  // Mes que se está mostrando (arranca en el mes actual)
  const [mesVista, setMesVista] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1));

  const anio = mesVista.getFullYear();
  const mes = mesVista.getMonth();
  const nombresMes = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const nombresDiaCorto = ['Do','Lu','Ma','Mi','Ju','Vi','Sa'];

  const primerDia = new Date(anio, mes, 1).getDay();      // 0=domingo
  const diasEnMes = new Date(anio, mes + 1, 0).getDate();

  // ¿Se puede ir al mes anterior? (no antes del mes actual)
  const puedeAnterior = new Date(anio, mes, 1) > new Date(hoy.getFullYear(), hoy.getMonth(), 1);

  const iso = (d) => `${anio}-${String(mes + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const estaDeshabilitado = (d) => {
    const fecha = new Date(anio, mes, d);
    fecha.setHours(0, 0, 0, 0);
    if (fecha <= hoy) return true;                 // hoy y días pasados
    if (fecha.getDay() === 0) return true;         // domingos
    if (feriados.includes(iso(d))) return true;    // feriados
    return false;
  };

  // Armar las celdas (huecos antes del día 1 + días del mes)
  const celdas = [];
  for (let i = 0; i < primerDia; i++) celdas.push(null);
  for (let d = 1; d <= diasEnMes; d++) celdas.push(d);

  return (
    <div className="border-2 border-gray-200 rounded-lg p-3">
      {/* Encabezado mes + navegación */}
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => puedeAnterior && setMesVista(new Date(anio, mes - 1, 1))}
          disabled={!puedeAnterior}
          className={`p-1 rounded ${puedeAnterior ? 'hover:bg-gray-100' : 'opacity-30 cursor-not-allowed'}`}
        >
          <ChevronLeft className="w-5 h-5" style={{ color: COLORS.azulTexto }} />
        </button>
        <span className="font-bold text-sm" style={{ color: COLORS.azulTexto }}>{nombresMes[mes]} {anio}</span>
        <button
          type="button"
          onClick={() => setMesVista(new Date(anio, mes + 1, 1))}
          className="p-1 rounded hover:bg-gray-100"
        >
          <ChevronRight className="w-5 h-5" style={{ color: COLORS.azulTexto }} />
        </button>
      </div>

      {/* Nombres de días */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {nombresDiaCorto.map((n, i) => (
          <div key={i} className="text-center text-xs font-bold text-gray-400">{n}</div>
        ))}
      </div>

      {/* Días */}
      <div className="grid grid-cols-7 gap-1">
        {celdas.map((d, i) => {
          if (d === null) return <div key={i} />;
          const dis = estaDeshabilitado(d);
          const sel = seleccionado === iso(d);
          return (
            <button
              key={i}
              type="button"
              disabled={dis}
              onClick={() => onSeleccionar(iso(d))}
              className={`aspect-square rounded-lg text-sm font-semibold flex items-center justify-center transition-colors
                ${sel ? 'text-white' : dis ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-blue-50'}`}
              style={sel ? { backgroundColor: COLORS.azul } : {}}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============ APP PRINCIPAL ============
// ============================================================
//  MÓDULO REVENDEDOR — R1: cartera de clientes
// ============================================================
// ============================================================
//  R2 — Sección de márgenes (dentro del módulo revendedor)
// ============================================================
// Campo de margen con doble entrada: % <-> precio sobre un costo de referencia.
// esHeredado = true cuando el valor mostrado viene de un nivel superior (no es propio).
// ============================================================
//  R2 — Sección de márgenes (dentro del módulo revendedor)
// ============================================================
// Editor de margen con doble entrada (% <-> precio). Se abre con el lápiz.
function EditorMargen({ costoRef, valorInicial, esHeredado, onGuardar, onCancelar }) {
  const [pct, setPct] = useState(valorInicial != null ? String(valorInicial) : '');
  const [precio, setPrecio] = useState(
    (valorInicial != null && costoRef) ? String(Math.round(costoRef * (1 + valorInicial / 100))) : ''
  );
  function cambiarPct(v) {
    setPct(v);
    const n = parseFloat(v.replace(',', '.'));
    if (isFinite(n) && costoRef) setPrecio(String(Math.round(costoRef * (1 + n / 100))));
    else setPrecio('');
  }
  function cambiarPrecio(v) {
    setPrecio(v);
    const n = parseFloat(v.replace(',', '.'));
    if (isFinite(n) && costoRef) setPct(String(Math.round(((n / costoRef) - 1) * 10000) / 100));
    else setPct('');
  }
  function guardar() {
    const n = parseFloat(String(pct).replace(',', '.'));
    if (!isFinite(n)) return;
    onGuardar(Math.round(n * 100) / 100);
  }
  return (
    <div className="mt-1 p-2 bg-blue-50 rounded-lg">
      {esHeredado && (
        <p className="text-xs text-gray-500 mb-1">Ahora hereda {valorInicial != null ? valorInicial + '%' : 'el general'}. Cambialo para ponerle uno propio.</p>
      )}
      <div className="flex items-end gap-2 flex-wrap">
        <div>
          <label className="block text-xs text-gray-500 mb-0.5">Margen %</label>
          <div className="flex items-center">
            <input type="text" inputMode="decimal" value={pct} onChange={e => cambiarPct(e.target.value)}
              placeholder="0" className="w-20 px-2 py-2 border border-gray-300 rounded-lg text-right" autoFocus />
            <span className="ml-1 text-gray-500">%</span>
          </div>
        </div>
        {costoRef ? (
          <div>
            <label className="block text-xs text-gray-500 mb-0.5">Precio (sobre ${Math.round(costoRef)})</label>
            <div className="flex items-center">
              <span className="mr-1 text-gray-500">$</span>
              <input type="text" inputMode="decimal" value={precio} onChange={e => cambiarPrecio(e.target.value)}
                placeholder="0" className="w-24 px-2 py-2 border border-gray-300 rounded-lg text-right" />
            </div>
          </div>
        ) : null}
        <button onClick={guardar} className="px-3 py-2 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: COLORS.azul }}>Guardar</button>
        <button onClick={onCancelar} className="px-3 py-2 rounded-lg text-sm font-bold border border-gray-300 text-gray-600 hover:bg-gray-50">Cancelar</button>
      </div>
    </div>
  );
}

// Una fila de margen: muestra el % (propio o heredado) y un lápiz para editar.
function FilaMargen({ etiqueta, sub, costoRef, propio, heredado, onGuardar, onBorrar, abierto, onAbrir, onCerrar }) {
  const valorMostrar = propio != null ? propio : heredado;
  return (
    <div className="border rounded-lg p-2 mt-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-gray-800 truncate">{etiqueta}</div>
          {sub && <div className="text-xs text-gray-400">{sub}</div>}
        </div>
        <div className="text-sm font-bold" style={{ color: propio != null ? COLORS.azul : '#9ca3af' }}>
          {valorMostrar != null ? valorMostrar + '%' : '—'}
          {propio == null && valorMostrar != null && <span className="ml-1 text-xs font-normal text-gray-400">(heredado)</span>}
        </div>
        <button onClick={abierto ? onCerrar : onAbrir} className="p-2 text-gray-500 hover:text-blue-600" title="Editar margen">
          <Pencil className="w-4 h-4" />
        </button>
        {propio != null && onBorrar && (
          <button onClick={onBorrar} className="p-2 text-gray-500 hover:text-red-600" title="Quitar (volver a heredar)">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      {abierto && (
        <EditorMargen costoRef={costoRef} valorInicial={valorMostrar} esHeredado={propio == null}
          onGuardar={onGuardar} onCancelar={onCerrar} />
      )}
    </div>
  );
}

function SeccionMargenes({ usuario, productos }) {
  const [margenes, setMargenes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [abierto, setAbierto] = useState(null); // clave del editor abierto

  const [buscaMarca, setBuscaMarca] = useState('');
  const [buscaArt, setBuscaArt] = useState('');
  const [clientesRev, setClientesRev] = useState([]);
  const [buscaCliente, setBuscaCliente] = useState('');
  const [clienteSel, setClienteSel] = useState(null);
  const [buscaMarcaC, setBuscaMarcaC] = useState('');
  const [buscaArtC, setBuscaArtC] = useState('');

  // Diálogo de dependientes: { pendiente, dependientes } o null
  const [dialogoDep, setDialogoDep] = useState(null);

  useEffect(() => { cargarTodo(); /* eslint-disable-next-line */ }, []);

  async function cargarTodo() {
    setCargando(true); setError('');
    try {
      const [rM, rC] = await Promise.all([
        fetch(`${BACKEND_URL}/api/revendedor/margenes`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) }),
        fetch(`${BACKEND_URL}/api/revendedor/clientes`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) })
      ]);
      const dM = await rM.json(); const dC = await rC.json();
      if (dM.ok) setMargenes(dM.margenes || []);
      if (dC.ok) setClientesRev(dC.clientes || []);
    } catch (e) { setError('No se pudo cargar.'); }
    finally { setCargando(false); }
  }

  function getMargen(cf, nivel, clave) {
    const m = margenes.find(x => x.clienteFinal === (cf||'') && x.nivel === nivel && x.clave === (clave||''));
    return m ? m.porcentaje : null;
  }

  // Valor heredado del nivel de arriba (misma lógica de cascada del backend).
  function getHeredado(clienteFinal, nivel, clave, marcaDelArticulo) {
    const cf = clienteFinal || ''; const padres = [];
    if (nivel === 'articulo' && cf) { padres.push(['marca', marcaDelArticulo, cf]); padres.push(['general','',cf]); padres.push(['articulo',clave,'']); padres.push(['marca',marcaDelArticulo,'']); padres.push(['general','','']); }
    else if (nivel === 'marca' && cf) { padres.push(['general','',cf]); padres.push(['marca',clave,'']); padres.push(['general','','']); }
    else if (nivel === 'general' && cf) { padres.push(['general','','']); }
    else if (nivel === 'articulo' && !cf) { padres.push(['marca',marcaDelArticulo,'']); padres.push(['general','','']); }
    else if (nivel === 'marca' && !cf) { padres.push(['general','','']); }
    for (const [niv, clv, cli] of padres) {
      if ((niv === 'marca' || niv === 'articulo') && !clv) continue;
      const v = getMargen(cli, niv, clv);
      if (v != null) return v;
    }
    return null;
  }

  // Marca de un artículo (del catálogo).
  function marcaDe(codigo) { const p = (productos||[]).find(x => x.codigo === codigo); return p ? p.marca : ''; }

  // Encuentra los márgenes MÁS ESPECÍFICOS que dependen del que se está por cambiar.
  function dependientesDe(clienteFinal, nivel, clave) {
    const cf = clienteFinal || '';
    const deps = [];
    for (const m of margenes) {
      if (m.clienteFinal === cf && m.nivel === nivel && m.clave === (clave||'')) continue; // el propio no
      let depende = false;
      if (nivel === 'general' && cf === '') {
        // general global -> todo lo demás (marcas/artículos globales + todo de clientes)
        depende = !(m.clienteFinal === '' && m.nivel === 'general' && m.clave === '');
      } else if (nivel === 'general' && cf !== '') {
        // general de un cliente -> marcas y artículos de ESE cliente
        depende = (m.clienteFinal === cf && (m.nivel === 'marca' || m.nivel === 'articulo'));
      } else if (nivel === 'marca') {
        // marca (global o cliente) -> artículos de esa marca, en el mismo ámbito
        if (m.clienteFinal === cf && m.nivel === 'articulo' && marcaDe(m.clave) === clave) depende = true;
        // marca global -> también su versión por cada cliente y los artículos de esa marca por cliente
        if (cf === '' && m.nivel === 'marca' && m.clave === clave && m.clienteFinal !== '') depende = true;
        if (cf === '' && m.nivel === 'articulo' && marcaDe(m.clave) === clave && m.clienteFinal !== '') depende = true;
      }
      if (depende) deps.push(m);
    }
    return deps;
  }

  // Llamadas al backend
  async function apiFijar(clienteFinal, nivel, clave, porcentaje) {
    const r = await fetch(`${BACKEND_URL}/api/revendedor/margenes/fijar`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ token: usuario.token, clienteFinal, nivel, clave, porcentaje })
    });
    return r.json();
  }
  async function apiBorrarVarios(lista) {
    const r = await fetch(`${BACKEND_URL}/api/revendedor/margenes/borrar-varios`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ token: usuario.token, margenes: lista })
    });
    return r.json();
  }
  async function apiBorrar(clienteFinal, nivel, clave) {
    const r = await fetch(`${BACKEND_URL}/api/revendedor/margenes/borrar`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ token: usuario.token, clienteFinal, nivel, clave })
    });
    return r.json();
  }

  // Guardar un margen: si hay dependientes más específicos, preguntar antes.
  async function guardar(clienteFinal, nivel, clave, porcentaje) {
    const deps = dependientesDe(clienteFinal, nivel, clave);
    if (deps.length > 0) {
      // Mostrar diálogo; guardamos el pendiente para aplicarlo tras la elección
      setDialogoDep({ pendiente: { clienteFinal, nivel, clave, porcentaje }, dependientes: deps });
      return;
    }
    await apiFijar(clienteFinal, nivel, clave, porcentaje);
    setAbierto(null);
    cargarTodo();
  }

  // Resolución del diálogo de dependientes
  async function resolverDialogo(borrarDeps) {
    const { pendiente, dependientes } = dialogoDep;
    await apiFijar(pendiente.clienteFinal, pendiente.nivel, pendiente.clave, pendiente.porcentaje);
    if (borrarDeps) {
      await apiBorrarVarios(dependientes.map(d => ({ clienteFinal: d.clienteFinal, nivel: d.nivel, clave: d.clave })));
    }
    setDialogoDep(null);
    setAbierto(null);
    cargarTodo();
  }

  async function borrar(clienteFinal, nivel, clave) {
    await apiBorrar(clienteFinal, nivel, clave);
    setAbierto(null);
    cargarTodo();
  }

  const marcas = React.useMemo(() => {
    const s = new Set((productos||[]).map(p => p.marca).filter(Boolean));
    return Array.from(s).sort((a,b)=>a.localeCompare(b,'es'));
  }, [productos]);
  function costoDeMarca(marca) { const p = (productos||[]).find(x => x.marca === marca && costoDe(x) > 0); return p ? costoDe(p) : 1000; }

  const marcasFiltradas = buscaMarca.trim() ? marcas.filter(m => m.toLowerCase().includes(buscaMarca.toLowerCase())).slice(0,10) : [];
  const marcasFiltradasC = buscaMarcaC.trim() ? marcas.filter(m => m.toLowerCase().includes(buscaMarcaC.toLowerCase())).slice(0,10) : [];
  // Búsqueda de artículos: por nombre (limpio Y original), código o marca,
  // ignorando acentos y aceptando varias palabras (todas deben aparecer).
  function coincideArticulo(p, texto) {
    const norm = (s) => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    const campos = norm(`${p.nombre||''} ${p.descripcionOriginal||''} ${p.codigo||''} ${p.marca||''}`);
    const palabras = norm(texto).split(/\s+/).filter(Boolean);
    return palabras.every(w => campos.includes(w));
  }
  // Costo (precio de lista 5, con IVA) de un producto interno.
  function costoDe(p) { return p && p.precios ? (p.precios[5] || p.precios[1] || 0) : 0; }
  const artFiltrados = buscaArt.trim() ? (productos||[]).filter(p => coincideArticulo(p, buscaArt)).slice(0,15) : [];
  const artFiltradosC = buscaArtC.trim() ? (productos||[]).filter(p => coincideArticulo(p, buscaArtC)).slice(0,15) : [];
  const clientesFiltrados = buscaCliente.trim() ? clientesRev.filter(c => (c.nombre||'').toLowerCase().includes(buscaCliente.toLowerCase())) : clientesRev;

  const descArt = (codigo) => { const p=(productos||[]).find(x=>x.codigo===codigo); return p ? p.nombre : codigo; };
  const inputCls = "w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500";
  const cf = clienteSel ? String(clienteSel.id) : '';

  if (cargando) return <div className="p-8 text-center text-gray-500">Cargando márgenes…</div>;

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

      {/* SECCIÓN 1 — GLOBAL */}
      <div className="border rounded-lg p-3">
        <h3 className="font-black mb-2" style={{ color: COLORS.azulTexto }}>Para todos los clientes</h3>

        <div className="mb-4">
          <p className="text-sm font-bold text-gray-700 mb-1">Margen general (todos los productos)</p>
          <FilaMargen etiqueta="Margen general" costoRef={1000}
            propio={getMargen('','general','')} heredado={null}
            abierto={abierto==='g-global'} onAbrir={()=>setAbierto('g-global')} onCerrar={()=>setAbierto(null)}
            onGuardar={(p)=>guardar('','general','',p)} onBorrar={null} />
        </div>

        <div className="mb-4">
          <p className="text-sm font-bold text-gray-700 mb-1">Margen por marca</p>
          <input value={buscaMarca} onChange={e=>setBuscaMarca(e.target.value)} placeholder="🔍 Buscar marca…" className={inputCls} />
          {marcasFiltradas.map(m => (
            <FilaMargen key={m} etiqueta={m} costoRef={costoDeMarca(m)}
              propio={getMargen('','marca',m)} heredado={getHeredado('','marca',m)}
              abierto={abierto==='m-'+m} onAbrir={()=>setAbierto('m-'+m)} onCerrar={()=>setAbierto(null)}
              onGuardar={(p)=>guardar('','marca',m,p)} onBorrar={()=>borrar('','marca',m)} />
          ))}
        </div>

        <div>
          <p className="text-sm font-bold text-gray-700 mb-1">Margen por artículo</p>
          <input value={buscaArt} onChange={e=>setBuscaArt(e.target.value)} placeholder="🔍 Buscar por nombre o código…" className={inputCls} />
          {artFiltrados.map(p => (
            <FilaMargen key={p.codigo} etiqueta={p.nombre} sub={`${p.codigo} · ${p.marca}`} costoRef={costoDe(p)}
              propio={getMargen('','articulo',p.codigo)} heredado={getHeredado('','articulo',p.codigo,p.marca)}
              abierto={abierto==='a-'+p.codigo} onAbrir={()=>setAbierto('a-'+p.codigo)} onCerrar={()=>setAbierto(null)}
              onGuardar={(pp)=>guardar('','articulo',p.codigo,pp)} onBorrar={()=>borrar('','articulo',p.codigo)} />
          ))}
        </div>
      </div>

      {/* SECCIÓN 2 — POR CLIENTE */}
      <div className="border rounded-lg p-3">
        <h3 className="font-black mb-2" style={{ color: COLORS.azulTexto }}>Para un cliente puntual</h3>
        <input value={buscaCliente} onChange={e=>setBuscaCliente(e.target.value)} placeholder="🔍 Buscar cliente de tu cartera…" className={inputCls} />
        {!clienteSel && (
          <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
            {clientesFiltrados.map(c => (
              <button key={c.id} onClick={()=>{setClienteSel(c); setAbierto(null);}} className="block w-full text-left p-2 hover:bg-gray-100 rounded text-sm">
                <span className="font-bold">{c.nombre}</span> <span className="text-gray-500">· {c.localidad}</span>
              </button>
            ))}
            {clientesRev.length===0 && <p className="text-xs text-gray-400 p-2">Primero cargá clientes en "Mis clientes".</p>}
          </div>
        )}

        {clienteSel && (
          <div className="mt-3">
            <div className="flex items-center gap-2 mb-3">
              <span className="font-bold">{clienteSel.nombre}</span>
              <button onClick={()=>{setClienteSel(null); setAbierto(null);}} className="text-sm text-blue-600">cambiar cliente</button>
            </div>

            <div className="mb-4">
              <p className="text-sm font-bold text-gray-700 mb-1">Margen general de este cliente</p>
              <FilaMargen etiqueta="Margen general" costoRef={1000}
                propio={getMargen(cf,'general','')} heredado={getHeredado(cf,'general','')}
                abierto={abierto==='cg'} onAbrir={()=>setAbierto('cg')} onCerrar={()=>setAbierto(null)}
                onGuardar={(p)=>guardar(cf,'general','',p)} onBorrar={()=>borrar(cf,'general','')} />
            </div>

            <div className="mb-4">
              <p className="text-sm font-bold text-gray-700 mb-1">Margen por marca (de este cliente)</p>
              <input value={buscaMarcaC} onChange={e=>setBuscaMarcaC(e.target.value)} placeholder="🔍 Buscar marca…" className={inputCls} />
              {marcasFiltradasC.map(m => (
                <FilaMargen key={m} etiqueta={m} costoRef={costoDeMarca(m)}
                  propio={getMargen(cf,'marca',m)} heredado={getHeredado(cf,'marca',m)}
                  abierto={abierto==='cm-'+m} onAbrir={()=>setAbierto('cm-'+m)} onCerrar={()=>setAbierto(null)}
                  onGuardar={(p)=>guardar(cf,'marca',m,p)} onBorrar={()=>borrar(cf,'marca',m)} />
              ))}
            </div>

            <div>
              <p className="text-sm font-bold text-gray-700 mb-1">Margen por artículo (de este cliente)</p>
              <input value={buscaArtC} onChange={e=>setBuscaArtC(e.target.value)} placeholder="🔍 Buscar por nombre o código…" className={inputCls} />
              {artFiltradosC.map(p => (
                <FilaMargen key={p.codigo} etiqueta={p.nombre} sub={`${p.codigo} · ${p.marca}`} costoRef={costoDe(p)}
                  propio={getMargen(cf,'articulo',p.codigo)} heredado={getHeredado(cf,'articulo',p.codigo,p.marca)}
                  abierto={abierto==='ca-'+p.codigo} onAbrir={()=>setAbierto('ca-'+p.codigo)} onCerrar={()=>setAbierto(null)}
                  onGuardar={(pp)=>guardar(cf,'articulo',p.codigo,pp)} onBorrar={()=>borrar(cf,'articulo',p.codigo)} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Diálogo de dependientes */}
      {dialogoDep && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[80] p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5">
            <p className="font-bold text-gray-900 mb-1">Hay márgenes más específicos</p>
            <p className="text-sm text-gray-600 mb-3">
              Tenés {dialogoDep.dependientes.length} margen{dialogoDep.dependientes.length!==1?'es':''} más específico{dialogoDep.dependientes.length!==1?'s':''} que dependen de este.
              ¿Querés mantenerlos como están, o que vuelvan a heredar el nuevo valor?
            </p>
            <div className="flex flex-col gap-2">
              <button onClick={()=>resolverDialogo(false)} className="w-full py-2 rounded-lg font-bold text-white" style={{ backgroundColor: COLORS.azul }}>Mantenerlos como están</button>
              <button onClick={()=>resolverDialogo(true)} className="w-full py-2 rounded-lg font-bold border border-gray-300 text-gray-700 hover:bg-gray-50">Que vuelvan a heredar</button>
              <button onClick={()=>setDialogoDep(null)} className="w-full py-2 text-sm text-gray-500">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ============================================================
//  R3 — Levantar pedido a un cliente, con consolidado en vivo
// ============================================================
// Resuelve el margen (%) de un artículo para un cliente según la cascada de
// 6 niveles, usando la lista de márgenes ya cargada. Devuelve el % o null.
function resolverMargenFront(margenes, clienteFinal, articulo, marcaArt) {
  const cf = String(clienteFinal || '');
  const get = (cli, niv, clv) => {
    const m = margenes.find(x => x.clienteFinal === (cli||'') && x.nivel === niv && x.clave === (clv||''));
    return m ? m.porcentaje : null;
  };
  const busquedas = [
    ['articulo', String(articulo||''), cf],   // 6
    ['marca',    String(marcaArt||''), cf],    // 5
    ['general',  '',                   cf],    // 4
    ['articulo', String(articulo||''), ''],    // 3
    ['marca',    String(marcaArt||''), ''],    // 2
    ['general',  '',                   ''],     // 1
  ];
  for (const [niv, clv, cli] of busquedas) {
    if ((niv === 'marca' || niv === 'articulo') && !clv) continue;
    const v = get(cli, niv, clv);
    if (v != null) return v;
  }
  return null;
}

function SeccionLevantarPedido({ usuario, productos, onLevantar, vistaInicial }) {
  const [vista, setVista] = useState(vistaInicial || 'clientes'); // 'clientes' | 'estadisticas'
  const [clientes, setClientes] = useState([]);
  const [margenes, setMargenes] = useState([]);
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [buscaCliente, setBuscaCliente] = useState('');

  useEffect(() => { cargarTodo(); /* eslint-disable-next-line */ }, []);

  async function cargarTodo() {
    setCargando(true); setError('');
    try {
      const [rC, rM, rP] = await Promise.all([
        fetch(`${BACKEND_URL}/api/revendedor/clientes`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) }),
        fetch(`${BACKEND_URL}/api/revendedor/margenes`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) }),
        fetch(`${BACKEND_URL}/api/revendedor/pedidos`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) })
      ]);
      const dC = await rC.json(); const dM = await rM.json(); const dP = await rP.json();
      if (dC.ok) setClientes(dC.clientes || []);
      if (dM.ok) setMargenes(dM.margenes || []);
      if (dP.ok) setItems(dP.items || []);
    } catch (e) { setError('No se pudo cargar.'); }
    finally { setCargando(false); }
  }

  const costoDe = (p) => p && p.precios ? (p.precios[5] || p.precios[1] || 0) : 0;
  function precioVenta(p, idCliente) {
    const costo = costoDe(p);
    const pct = resolverMargenFront(margenes, String(idCliente), p.codigo, p.marca);
    return pct == null ? costo : Math.round(costo * (1 + pct / 100));
  }

  // Consolidado: suma todos los pedidos en preparación.
  const consolidado = React.useMemo(() => {
    let unidades = 0, costoTotal = 0, ventaTotal = 0;
    for (const it of items) {
      const p = (productos||[]).find(x => x.codigo === it.codigoArticulo);
      if (!p) continue;
      unidades += it.cantidad;
      costoTotal += costoDe(p) * it.cantidad;
      ventaTotal += precioVenta(p, it.idClienteFinal) * it.cantidad;
    }
    const ganancia = ventaTotal - costoTotal;
    const pct = costoTotal > 0 ? (ganancia / costoTotal) * 100 : 0;
    return { unidades, costoTotal, ventaTotal, ganancia, pct };
    // eslint-disable-next-line
  }, [items, margenes, productos]);

  const fmt = (n) => '$' + Math.round(n).toLocaleString('es-AR');
  const itemsPorCliente = (id) => items.filter(x => x.idClienteFinal === id).length;
  const clientesFiltrados = buscaCliente.trim() ? clientes.filter(c => (c.nombre||'').toLowerCase().includes(buscaCliente.toLowerCase())) : clientes;
  const inputCls = "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2";

  if (cargando) return <div className="p-8 text-center text-gray-500">Cargando…</div>;

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: VERDE_REV.fondo }}>
      {/* Pestañas: elegir cliente / estadísticas */}
      <div className="flex gap-2 p-3 border-b bg-white">
        <button onClick={()=>setVista('clientes')} className="flex-1 py-2 rounded-lg text-sm font-bold"
          style={vista==='clientes' ? { backgroundColor: VERDE_REV.principal, color:'white' } : { backgroundColor:'#f3f4f6', color:'#374151' }}>
          Elegir cliente
        </button>
        <button onClick={()=>setVista('estadisticas')} className="flex-1 py-2 rounded-lg text-sm font-bold"
          style={vista==='estadisticas' ? { backgroundColor: VERDE_REV.principal, color:'white' } : { backgroundColor:'#f3f4f6', color:'#374151' }}>
          Estadísticas
        </button>
      </div>

      {error && <div className="m-3 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

      {vista === 'clientes' && (
        <div className="p-4">
          <p className="text-sm font-bold mb-2" style={{ color: VERDE_REV.principal }}>Elegí un cliente para tomarle el pedido</p>
          <input value={buscaCliente} onChange={e=>setBuscaCliente(e.target.value)} placeholder="🔍 Buscar cliente…" className={inputCls + ' bg-white'} style={{ borderColor: VERDE_REV.claro }} />
          <div className="mt-2 space-y-1">
            {clientesFiltrados.map(c => {
              const n = itemsPorCliente(c.id);
              return (
                <button key={c.id} onClick={()=>onLevantar(c)} className="block w-full text-left p-3 bg-white rounded-lg border hover:bg-gray-50">
                  <span className="font-bold">{c.nombre}</span> <span className="text-gray-500 text-sm">· {c.localidad}</span>
                  {n > 0 && <span className="ml-2 text-xs text-white px-2 py-0.5 rounded-full" style={{ backgroundColor: VERDE_REV.claro }}>{n} ítem{n!==1?'s':''}</span>}
                </button>
              );
            })}
            {clientes.length === 0 && <p className="text-xs text-gray-400 p-2">Primero cargá clientes en "Mis clientes".</p>}
          </div>
        </div>
      )}

      {vista === 'estadisticas' && (
        <div className="p-4">
          <p className="text-sm font-bold mb-2" style={{ color: VERDE_REV.principal }}>Consolidado (lo que vas a pedirle a San-Ras)</p>
          <div className="bg-white rounded-xl p-4 space-y-2 border">
            <div className="flex justify-between"><span className="text-gray-500">Unidades totales</span><strong>{consolidado.unidades}</strong></div>
            <div className="flex justify-between"><span className="text-gray-500">Costo lista 5</span><strong>{fmt(consolidado.costoTotal)}</strong></div>
            <div className="flex justify-between"><span className="text-gray-500">Venta a tus clientes</span><strong>{fmt(consolidado.ventaTotal)}</strong></div>
            <div className="flex justify-between pt-2 border-t text-lg">
              <span className="font-bold" style={{ color: VERDE_REV.principal }}>Ganancia</span>
              <strong style={{ color: VERDE_REV.principal }}>{fmt(consolidado.ganancia)} ({consolidado.pct.toFixed(1)}%)</strong>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2">Esta pantalla es privada: no la muestres al cliente.</p>

          {/* Desglose por cliente */}
          {clientes.filter(c => itemsPorCliente(c.id) > 0).length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-bold mb-1" style={{ color: VERDE_REV.principal }}>Por cliente</p>
              <div className="space-y-1">
                {clientes.filter(c => itemsPorCliente(c.id) > 0).map(c => {
                  const its = items.filter(x => x.idClienteFinal === c.id);
                  let u=0, v=0;
                  for (const it of its) { const p=(productos||[]).find(x=>x.codigo===it.codigoArticulo); if(!p) continue; u+=it.cantidad; v+=precioVenta(p,c.id)*it.cantidad; }
                  return (
                    <div key={c.id} className="flex items-center gap-2 bg-white rounded p-2 text-sm border">
                      <span className="flex-1 font-bold truncate">{c.nombre}</span>
                      <span className="text-gray-500">{u} u</span>
                      <span className="font-bold">{fmt(v)}</span>
                      <button onClick={()=>onLevantar(c)} className="text-xs font-bold" style={{ color: VERDE_REV.principal }}>abrir</button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}



// ============================================================
//  MENÚ RÁPIDO PARA PEDIR (desplegable con tilde) — solo revendedores
// ============================================================
//  Alternativa al catálogo de fotos para levantar pedidos: un buscador
//  desplegable donde cada producto muestra el precio de venta del cliente
//  (margen aplicado) y al tocar se suma al pedido. Las cantidades se ajustan
//  en la lista de abajo. Reutiliza la misma lógica de precio y de guardado.
function MenuRapidoPedido({ productos, items, precioUnit, onFijar, nombreCliente, paraMi }) {
  const [busca, setBusca] = useState('');
  const fmt = (n) => '$' + Math.round(n).toLocaleString('es-AR');

  const filtrados = busca.trim().length >= 2
    ? (productos || []).filter(p => {
        const t = busca.toLowerCase();
        return (p.nombre || '').toLowerCase().includes(t)
          || (p.descripcionOriginal || '').toLowerCase().includes(t)
          || (p.codigo || '').toLowerCase().includes(t)
          || (p.marca || '').toLowerCase().includes(t);
      }).slice(0, 20)
    : [];

  const cant = (cod) => Number(items[cod] || 0);
  const sumar = (cod, delta) => onFijar(cod, Math.max(0, cant(cod) + delta));
  const poner = (cod, v) => onFijar(cod, Math.max(0, parseInt(v) || 0));

  // Productos ya en el pedido (para la lista de abajo).
  const enPedido = Object.keys(items).filter(c => cant(c) > 0)
    .map(c => (productos || []).find(p => p.codigo === c)).filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto p-4 pb-32">
      <p className="text-sm font-bold mb-2" style={{ color: VERDE_REV.principal }}>
        {paraMi ? 'Menú rápido · tu pedido' : <>Menú rápido · pedido de <span className="uppercase">{nombreCliente}</span></>}
      </p>

      {/* Buscador */}
      <div className="relative">
        <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="🔍 Buscar producto por nombre, marca o código…"
          className="w-full px-4 py-3 rounded-lg border text-sm bg-white" style={{ borderColor: VERDE_REV.claro }} autoFocus />
        {busca.trim().length >= 2 && (
          <div className="border rounded-lg mt-1 max-h-72 overflow-y-auto bg-white shadow">
            {filtrados.length === 0 && <p className="text-xs text-gray-400 px-3 py-2">Sin resultados.</p>}
            {filtrados.map(p => {
              const c = cant(p.codigo);
              return (
                <div key={p.codigo} className="flex items-center gap-2 px-3 py-2 border-b last:border-0"
                  style={c > 0 ? { backgroundColor: VERDE_REV.fondo } : {}}>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold truncate">{p.nombre || p.codigo}</div>
                    <div className="text-xs text-gray-400 truncate">{p.marca} · {p.codigo} · {fmt(precioUnit(p))}</div>
                  </div>
                  {c > 0 ? (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => sumar(p.codigo, -1)} className="w-7 h-7 rounded flex items-center justify-center text-white" style={{ backgroundColor: VERDE_REV.principal }}><Minus className="w-4 h-4" /></button>
                      <span className="w-8 text-center font-bold">{c}</span>
                      <button onClick={() => sumar(p.codigo, +1)} className="w-7 h-7 rounded flex items-center justify-center text-white" style={{ backgroundColor: VERDE_REV.principal }}><Plus className="w-4 h-4" /></button>
                    </div>
                  ) : (
                    <button onClick={() => sumar(p.codigo, +1)} className="px-3 py-1.5 rounded-lg text-sm font-bold text-white flex-shrink-0" style={{ backgroundColor: VERDE_REV.principal }}>Agregar</button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lista de lo ya cargado */}
      <div className="mt-4">
        <p className="text-sm font-bold mb-2" style={{ color: VERDE_REV.principal }}>En este pedido ({enPedido.length})</p>
        {enPedido.length === 0 ? (
          <p className="text-sm text-gray-400">Todavía no agregaste productos. Buscá arriba y tocá "Agregar".</p>
        ) : (
          <div className="space-y-1">
            {enPedido.map(p => (
              <div key={p.codigo} className="flex items-center gap-2 bg-white rounded-lg border p-2">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold truncate">{p.nombre || p.codigo}</div>
                  <div className="text-xs text-gray-400">{p.marca} · {fmt(precioUnit(p))} c/u</div>
                </div>
                <input type="number" min="0" value={cant(p.codigo)} onChange={e => poner(p.codigo, e.target.value)}
                  className="w-16 px-2 py-1 rounded border text-center" style={{ borderColor: VERDE_REV.claro }} />
                <span className="w-20 text-right text-sm font-bold">{fmt(precioUnit(p) * cant(p.codigo))}</span>
                <button onClick={() => onFijar(p.codigo, 0)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
//  SECCIÓN CONSOLIDAR (R4) — juntar pedidos y mandarlos a San-Ras
// ============================================================
function SeccionConsolidar({ usuario, productos, onEnviado }) {
  const [clientes, setClientes] = useState([]);
  const [margenes, setMargenes] = useState([]);
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const [seleccion, setSeleccion] = useState({});       // idCliente -> true/false
  const [expandido, setExpandido] = useState({});       // idCliente -> abierto/cerrado
  const [detalleClientes, setDetalleClientes] = useState(false); // tilde: mandar desglose a San-Ras
  const [stockPropio, setStockPropio] = useState([]);   // [{ codigoArticulo, cantidad }]
  const [buscaProd, setBuscaProd] = useState('');
  const [mostrarBuscador, setMostrarBuscador] = useState(false);

  const [limite, setLimite] = useState(null);           // { limite, usados, restantes }
  const [enviando, setEnviando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [resultado, setResultado] = useState(null);     // pantalla de éxito

  useEffect(() => { cargarTodo(); /* eslint-disable-next-line */ }, []);

  async function cargarTodo() {
    setCargando(true); setError('');
    try {
      const [rC, rM, rP, rL] = await Promise.all([
        fetch(`${BACKEND_URL}/api/revendedor/clientes`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) }),
        fetch(`${BACKEND_URL}/api/revendedor/margenes`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) }),
        fetch(`${BACKEND_URL}/api/revendedor/pedidos`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) }),
        fetch(`${BACKEND_URL}/api/revendedor/limite-hoy`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) })
      ]);
      const dC = await rC.json(); const dM = await rM.json(); const dP = await rP.json(); const dL = await rL.json();
      if (dC.ok) setClientes(dC.clientes || []);
      if (dM.ok) setMargenes(dM.margenes || []);
      if (dP.ok) setItems(dP.items || []);
      if (dL.ok) setLimite({ limite: dL.limite, usados: dL.usados, restantes: dL.restantes });
      // Por defecto, tildar todos los clientes que tienen pedido.
      if (dP.ok) {
        const sel = {};
        (dP.items || []).forEach(it => { sel[it.idClienteFinal] = true; });
        setSeleccion(sel);
      }
    } catch (e) { setError('No se pudo cargar.'); }
    finally { setCargando(false); }
  }

  const costoDe = (p) => p && p.precios ? (p.precios[5] || p.precios[1] || 0) : 0;
  const fmt = (n) => '$' + Math.round(n).toLocaleString('es-AR');
  const prodDe = (cod) => (productos || []).find(x => x.codigo === cod);
  const nombreProd = (cod) => { const p = prodDe(cod); return p ? (p.nombre || p.descripcionOriginal || cod) : cod; };

  // Clientes que tienen al menos un ítem en preparación.
  const clientesConPedido = clientes.filter(c => items.some(it => Number(it.idClienteFinal) === Number(c.id)));
  const itemsDe = (idc) => items.filter(it => Number(it.idClienteFinal) === Number(idc));
  const costoClienteLista5 = (idc) => itemsDe(idc).reduce((s, it) => { const p = prodDe(it.codigoArticulo); return s + (p ? costoDe(p) * it.cantidad : 0); }, 0);
  const unidadesCliente = (idc) => itemsDe(idc).reduce((s, it) => s + it.cantidad, 0);

  // Resumen EN VIVO según los tildes + stock propio.
  const resumen = React.useMemo(() => {
    let unidades = 0, costo = 0;
    const porArt = {};
    for (const c of clientesConPedido) {
      if (!seleccion[c.id]) continue;
      for (const it of itemsDe(c.id)) {
        const p = prodDe(it.codigoArticulo); if (!p) continue;
        unidades += it.cantidad; costo += costoDe(p) * it.cantidad;
        porArt[it.codigoArticulo] = (porArt[it.codigoArticulo] || 0) + it.cantidad;
      }
    }
    for (const sp of stockPropio) {
      const p = prodDe(sp.codigoArticulo); if (!p || sp.cantidad <= 0) continue;
      unidades += sp.cantidad; costo += costoDe(p) * sp.cantidad;
      porArt[sp.codigoArticulo] = (porArt[sp.codigoArticulo] || 0) + sp.cantidad;
    }
    return { unidades, costo, articulos: Object.keys(porArt).length };
    // eslint-disable-next-line
  }, [seleccion, stockPropio, items, clientes, productos]);

  const cantClientesSel = clientesConPedido.filter(c => seleccion[c.id]).length;

  function toggleCliente(id) { setSeleccion(s => ({ ...s, [id]: !s[id] })); }
  function toggleExpand(id) { setExpandido(s => ({ ...s, [id]: !s[id] })); }

  // Stock propio
  const prodFiltrados = buscaProd.trim().length >= 2
    ? (productos || []).filter(p => {
        const t = buscaProd.toLowerCase();
        return (p.nombre || '').toLowerCase().includes(t)
          || (p.descripcionOriginal || '').toLowerCase().includes(t)
          || (p.codigo || '').toLowerCase().includes(t)
          || (p.marca || '').toLowerCase().includes(t);
      }).slice(0, 15)
    : [];
  // Tocar un producto lo agrega (cantidad 1) o lo quita si ya estaba.
  // No cierra el buscador ni borra la búsqueda: así se eligen varios seguidos
  // y después se ajustan las cantidades abajo.
  function agregarPropio(p) {
    setStockPropio(sp => {
      const existe = sp.find(x => x.codigoArticulo === p.codigo);
      if (existe) return sp.filter(x => x.codigoArticulo !== p.codigo);  // destildar
      return [...sp, { codigoArticulo: p.codigo, cantidad: 1 }];
    });
  }
  function cambiarPropio(cod, cant) {
    const n = Math.max(0, parseInt(cant) || 0);
    setStockPropio(sp => n === 0 ? sp.filter(x => x.codigoArticulo !== cod) : sp.map(x => x.codigoArticulo === cod ? { ...x, cantidad: n } : x));
  }

  async function enviar() {
    setEnviando(true); setError('');
    try {
      const ids = clientesConPedido.filter(c => seleccion[c.id]).map(c => c.id);
      const r = await fetch(`${BACKEND_URL}/api/revendedor/consolidar/enviar`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ token: usuario.token, clientes: ids, stockPropio, detalleClientes })
      });
      const data = await r.json();
      if (!data.ok) { setError(data.motivo || 'No se pudo enviar el consolidado.'); setConfirmar(false); }
      else { setResultado(data); if (onEnviado) onEnviado(); }
    } catch (e) { setError('No se pudo conectar.'); setConfirmar(false); }
    finally { setEnviando(false); }
  }

  if (cargando) return <div className="p-8 text-center text-gray-500">Cargando…</div>;

  // Pantalla de éxito
  if (resultado) {
    return (
      <div className="flex-1 overflow-y-auto p-6 text-center" style={{ backgroundColor: VERDE_REV.fondo }}>
        <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4" style={{ backgroundColor: VERDE_REV.principal }}>
          <Check className="w-9 h-9 text-white" />
        </div>
        <h3 className="text-xl font-black mb-1" style={{ color: VERDE_REV.principal }}>¡Consolidado enviado!</h3>
        <p className="text-gray-600 text-sm mb-4">San-Ras ya recibió tu pedido.</p>
        <div className="bg-white rounded-xl p-4 border text-left space-y-1 max-w-xs mx-auto">
          {resultado.numeroPedido && <div className="flex justify-between text-sm"><span className="text-gray-500">Nº de pedido</span><strong>{resultado.numeroPedido}</strong></div>}
          <div className="flex justify-between text-sm"><span className="text-gray-500">Clientes</span><strong>{resultado.cantClientes}</strong></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Unidades</span><strong>{resultado.totalItems}</strong></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Total a pagar</span><strong>{fmt(resultado.total)}</strong></div>
        </div>
        <p className="text-xs text-gray-400 mt-4">Lo encontrás en "Mis consolidados".</p>
      </div>
    );
  }

  const sinPedidos = clientesConPedido.length === 0 && stockPropio.length === 0;
  const limiteAgotado = limite && limite.restantes <= 0;

  return (
    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: VERDE_REV.fondo }}>
      <div className="p-4 space-y-3">
        {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}

        {/* Aviso de límite diario */}
        {limite && (
          <div className="text-xs rounded-lg px-3 py-2 flex items-center gap-2"
            style={{ backgroundColor: limiteAgotado ? '#fef2f2' : 'white', color: limiteAgotado ? '#b91c1c' : '#374151', border: '1px solid ' + (limiteAgotado ? '#fecaca' : VERDE_REV.claro) }}>
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {limiteAgotado
              ? `Ya enviaste ${limite.usados} consolidado(s) hoy (máximo ${limite.limite}). Se renueva mañana.`
              : `Te quedan ${limite.restantes} consolidado(s) hoy (de ${limite.limite}).`}
          </div>
        )}

        {sinPedidos ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No tenés pedidos en preparación</p>
            <p className="text-gray-400 text-sm mt-1">Primero levantá pedidos a tus clientes.</p>
          </div>
        ) : (
          <>
            <p className="text-sm font-bold" style={{ color: VERDE_REV.principal }}>Elegí qué clientes entran en este envío</p>

            {/* Lista de clientes con pedido */}
            <div className="space-y-2">
              {clientesConPedido.map(c => {
                const abierto = expandido[c.id];
                const marcado = !!seleccion[c.id];
                return (
                  <div key={c.id} className="bg-white rounded-lg border overflow-hidden" style={marcado ? { borderColor: VERDE_REV.principal, borderWidth: 2 } : {}}>
                    <div className="flex items-center gap-2 p-3">
                      <button onClick={() => toggleCliente(c.id)} className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
                        style={marcado ? { backgroundColor: VERDE_REV.principal } : { border: '2px solid #d1d5db' }}>
                        {marcado && <Check className="w-4 h-4 text-white" />}
                      </button>
                      <div className="flex-1 min-w-0" onClick={() => toggleCliente(c.id)} style={{ cursor: 'pointer' }}>
                        <div className="font-bold text-gray-900 truncate">{c.nombre}</div>
                        <div className="text-xs text-gray-500">{c.localidad} · {unidadesCliente(c.id)} u · {fmt(costoClienteLista5(c.id))}</div>
                      </div>
                      <button onClick={() => toggleExpand(c.id)} className="p-1 text-gray-400">
                        <ChevronDown className={`w-5 h-5 transition-transform ${abierto ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                    {abierto && (
                      <div className="px-3 pb-3 pt-0 border-t bg-gray-50">
                        {itemsDe(c.id).map((it, i) => (
                          <div key={i} className="flex justify-between text-xs py-1">
                            <span className="text-gray-600 truncate pr-2">{nombreProd(it.codigoArticulo)}</span>
                            <span className="text-gray-900 font-bold flex-shrink-0">x{it.cantidad}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Stock propio (mercadería extra) */}
            <div className="bg-white rounded-lg border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-bold" style={{ color: VERDE_REV.principal }}>Agregar al pedido (stock propio)</span>
                <button onClick={() => setMostrarBuscador(m => !m)} className="text-xs font-bold flex items-center gap-1" style={{ color: VERDE_REV.principal }}>
                  <Plus className="w-4 h-4" /> Agregar
                </button>
              </div>
              <p className="text-xs text-gray-400 mb-2">Mercadería extra para tu depósito (no va a ningún cliente).</p>
              {mostrarBuscador && (
                <div className="mb-2">
                  <div className="flex gap-2">
                    <input value={buscaProd} onChange={e => setBuscaProd(e.target.value)} placeholder="🔍 Buscar producto…"
                      className="flex-1 px-3 py-2 rounded-lg border text-sm" style={{ borderColor: VERDE_REV.claro }} autoFocus />
                    <button onClick={() => { setMostrarBuscador(false); setBuscaProd(''); }}
                      className="px-3 py-2 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: VERDE_REV.principal }}>Listo</button>
                  </div>
                  {buscaProd.trim().length >= 2 && (
                    <div className="border rounded-lg mt-1 max-h-56 overflow-y-auto bg-white">
                      {prodFiltrados.length === 0 && <p className="text-xs text-gray-400 px-3 py-2">Sin resultados.</p>}
                      {prodFiltrados.map(p => {
                        const marcado = !!stockPropio.find(x => x.codigoArticulo === p.codigo);
                        return (
                          <button key={p.codigo} onClick={() => agregarPropio(p)}
                            className="flex items-center gap-2 w-full text-left px-3 py-2 hover:bg-gray-50 text-sm border-b last:border-0"
                            style={marcado ? { backgroundColor: VERDE_REV.fondo } : {}}>
                            <span className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                              style={marcado ? { backgroundColor: VERDE_REV.principal } : { border: '2px solid #d1d5db' }}>
                              {marcado && <Check className="w-3.5 h-3.5 text-white" />}
                            </span>
                            <span className="flex-1 min-w-0 truncate">
                              <span className="font-bold">{p.nombre || p.codigo}</span>
                              <span className="text-gray-400 text-xs"> · {p.marca} · {fmt(costoDe(p))}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {stockPropio.length > 0 && (
                    <p className="text-xs text-gray-500 mt-1">{stockPropio.length} producto(s) agregado(s). Ajustá las cantidades abajo.</p>
                  )}
                </div>
              )}
              {stockPropio.length > 0 && (
                <div className="space-y-1">
                  {stockPropio.map(sp => (
                    <div key={sp.codigoArticulo} className="flex items-center gap-2 text-sm">
                      <span className="flex-1 truncate">{nombreProd(sp.codigoArticulo)}</span>
                      <input type="number" min="0" value={sp.cantidad} onChange={e => cambiarPropio(sp.codigoArticulo, e.target.value)}
                        className="w-16 px-2 py-1 rounded border text-center" style={{ borderColor: VERDE_REV.claro }} />
                      <button onClick={() => cambiarPropio(sp.codigoArticulo, 0)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tilde: incluir detalle de clientes */}
            <label className="flex items-center gap-2 bg-white rounded-lg border p-3 cursor-pointer">
              <button type="button" onClick={() => setDetalleClientes(d => !d)} className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
                style={detalleClientes ? { backgroundColor: VERDE_REV.principal } : { border: '2px solid #d1d5db' }}>
                {detalleClientes && <Check className="w-4 h-4 text-white" />}
              </button>
              <div onClick={() => setDetalleClientes(d => !d)}>
                <div className="text-sm font-bold text-gray-800">Incluir el detalle de clientes en el pedido</div>
                <div className="text-xs text-gray-500">Si lo dejás sin tildar, San-Ras recibe el pedido totalizado, sin los nombres de tus clientes.</div>
              </div>
            </label>

            {/* Resumen en vivo */}
            <div className="bg-white rounded-xl p-4 border space-y-2">
              <div className="flex justify-between text-sm"><span className="text-gray-500">Clientes en el envío</span><strong>{cantClientesSel}</strong></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Artículos distintos</span><strong>{resumen.articulos}</strong></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Unidades totales</span><strong>{resumen.unidades}</strong></div>
              <div className="flex justify-between pt-2 border-t">
                <span className="font-bold" style={{ color: VERDE_REV.principal }}>Total a pagar a San-Ras</span>
                <strong style={{ color: VERDE_REV.principal }}>{fmt(resumen.costo)}</strong>
              </div>
            </div>

            <button onClick={() => setConfirmar(true)} disabled={limiteAgotado || resumen.unidades === 0}
              className="w-full py-3 rounded-lg font-bold text-white flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ backgroundColor: VERDE_REV.principal }}>
              <Send className="w-5 h-5" /> Enviar consolidado a San-Ras
            </button>
          </>
        )}
      </div>

      {/* Confirmación de envío */}
      {confirmar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5">
            <p className="font-black text-lg mb-1" style={{ color: VERDE_REV.principal }}>¿Enviar el consolidado?</p>
            <p className="text-sm text-gray-600 mb-1">Van <strong>{cantClientesSel}</strong> cliente(s), <strong>{resumen.unidades}</strong> unidades.</p>
            <p className="text-sm text-gray-600 mb-1">Total a pagar: <strong>{fmt(resumen.costo)}</strong></p>
            <p className="text-xs text-gray-400 mb-4">El pedido entra directo a San-Ras. {detalleClientes ? 'Incluye el detalle de tus clientes.' : 'Va totalizado, sin nombres de clientes.'}</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmar(false)} disabled={enviando} className="flex-1 py-2 rounded-lg border border-gray-300 font-bold text-gray-700 hover:bg-gray-50">Cancelar</button>
              <button onClick={enviar} disabled={enviando} className="flex-1 py-2 rounded-lg font-bold text-white" style={{ backgroundColor: VERDE_REV.principal }}>
                {enviando ? 'Enviando…' : 'Sí, enviar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
//  SECCIÓN MIS CONSOLIDADOS (R4) — histórico de lo ya enviado
// ============================================================
function SeccionMisConsolidados({ usuario, productos }) {
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [abierto, setAbierto] = useState(null);         // id del consolidado abierto
  const [detalle, setDetalle] = useState({});           // id -> { articulos, clientes }
  const [cargandoDet, setCargandoDet] = useState(null);

  useEffect(() => { cargar(); /* eslint-disable-next-line */ }, []);

  async function cargar() {
    setCargando(true); setError('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/revendedor/consolidados`, {
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token })
      });
      const data = await r.json();
      if (data.ok) setLista(data.consolidados || []);
      else setError(data.motivo || 'No se pudo cargar.');
    } catch (e) { setError('No se pudo conectar.'); }
    finally { setCargando(false); }
  }

  async function abrir(id) {
    if (abierto === id) { setAbierto(null); return; }
    setAbierto(id);
    if (!detalle[id]) {
      setCargandoDet(id);
      try {
        const r = await fetch(`${BACKEND_URL}/api/revendedor/consolidados/detalle`, {
          method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token, idConsolidado: id })
        });
        const data = await r.json();
        if (data.ok) setDetalle(d => ({ ...d, [id]: data.detalle }));
      } catch (e) {}
      finally { setCargandoDet(null); }
    }
  }

  const fmt = (n) => '$' + Math.round(n).toLocaleString('es-AR');
  const nombreProd = (cod) => { const p = (productos||[]).find(x => x.codigo === cod); return p ? (p.nombre || p.descripcionOriginal || cod) : cod; };
  const fechaCorta = (f) => { if (!f) return ''; const s = String(f).split(' ')[0]; const [a,m,d] = s.split('-'); return d && m && a ? `${d}/${m}/${a}` : s; };

  const escapar = (s) => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  // Trae el detalle (si no está) y abre una ventana de impresión con un remito
  // por cliente + una hoja de sobrante. El usuario imprime o guarda como PDF.
  async function imprimirRemitos(cab) {
    let det = detalle[cab.id];
    if (!det) {
      try {
        const r = await fetch(`${BACKEND_URL}/api/revendedor/consolidados/detalle`, {
          method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token, idConsolidado: cab.id })
        });
        const data = await r.json();
        if (data.ok) { det = data.detalle; setDetalle(d => ({ ...d, [cab.id]: det })); }
      } catch (e) {}
    }
    if (!det) { alert('No se pudo cargar el detalle del consolidado.'); return; }

    const fecha = fechaCorta(cab.fechaDia);
    const revendedor = usuario ? usuario.nombre : '';
    const sobrante = (det.articulos || []).filter(a => a.sobrante > 0);

    // Un remito por cliente
    const remitos = (det.clientes || []).map(cl => {
      const filas = (cl.detalle || []).map(d =>
        `<tr><td>${escapar(nombreProd(d.codigoArticulo))}</td><td style="text-align:right">${d.cantidad}</td></tr>`
      ).join('');
      const totalU = (cl.detalle || []).reduce((s,d)=>s+d.cantidad,0);
      return `
        <section class="remito">
          <div class="head">
            <div class="rev">${escapar(revendedor)}</div>
            <div class="fecha">Fecha: ${escapar(fecha)}</div>
          </div>
          <h2>Remito · ${escapar(cl.nombre)}</h2>
          <div class="dir">${escapar(cl.direccion || '')}${cl.localidad ? ' · ' + escapar(cl.localidad) : ''}</div>
          <table>
            <thead><tr><th>Producto</th><th style="text-align:right">Cant.</th></tr></thead>
            <tbody>${filas || '<tr><td colspan="2">Sin ítems</td></tr>'}</tbody>
            <tfoot><tr><td>Total unidades</td><td style="text-align:right">${totalU}</td></tr></tfoot>
          </table>
          <div class="firma">Recibí conforme: ____________________</div>
        </section>`;
    }).join('');

    // Hoja de sobrante (si hay)
    const hojaSobrante = sobrante.length > 0 ? `
      <section class="remito">
        <div class="head">
          <div class="rev">${escapar(revendedor)}</div>
          <div class="fecha">Fecha: ${escapar(fecha)}</div>
        </div>
        <h2>Sobrante en depósito</h2>
        <div class="dir">Mercadería que queda para vos después de repartir a tus clientes.</div>
        <table>
          <thead><tr><th>Producto</th><th style="text-align:right">Cant.</th></tr></thead>
          <tbody>${sobrante.map(a => `<tr><td>${escapar(nombreProd(a.codigoArticulo))}</td><td style="text-align:right">${a.sobrante}</td></tr>`).join('')}</tbody>
        </table>
      </section>` : '';

    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Remitos ${escapar(fecha)}</title>
      <style>
        * { box-sizing: border-box; }
        body { font-family: Arial, Helvetica, sans-serif; color: #111; margin: 0; padding: 0; }
        .remito { padding: 28px 32px; page-break-after: always; }
        .remito:last-child { page-break-after: auto; }
        .head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #1e2a6e; padding-bottom: 6px; margin-bottom: 14px; }
        .rev { font-weight: 800; font-size: 18px; color: #1e2a6e; text-transform: uppercase; }
        .fecha { font-size: 13px; color: #444; }
        h2 { font-size: 20px; margin: 6px 0; }
        .dir { font-size: 13px; color: #555; margin-bottom: 14px; }
        table { width: 100%; border-collapse: collapse; font-size: 14px; }
        th, td { border-bottom: 1px solid #ddd; padding: 7px 4px; text-align: left; }
        thead th { border-bottom: 2px solid #333; }
        tfoot td { font-weight: 800; border-top: 2px solid #333; border-bottom: none; }
        .firma { margin-top: 36px; font-size: 13px; color: #333; }
        @media print { .remito { padding: 14mm; } }
      </style></head><body>${remitos}${hojaSobrante}
      <script>window.onload=function(){setTimeout(function(){window.print();},200);};<\/script>
      </body></html>`;

    const w = window.open('', '_blank');
    if (!w) { alert('El navegador bloqueó la ventana de impresión. Permití las ventanas emergentes e intentá de nuevo.'); return; }
    w.document.open(); w.document.write(html); w.document.close();
  }

  if (cargando) return <div className="p-8 text-center text-gray-500">Cargando…</div>;

  return (
    <div className="flex-1 overflow-y-auto p-4" style={{ backgroundColor: VERDE_REV.fondo }}>
      {error && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}
      {lista.length === 0 ? (
        <div className="text-center py-12">
          <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Todavía no enviaste consolidados</p>
        </div>
      ) : (
        <div className="space-y-2">
          {lista.map(c => {
            const det = detalle[c.id];
            return (
              <div key={c.id} className="bg-white rounded-lg border overflow-hidden">
                <button onClick={() => abrir(c.id)} className="w-full flex items-center gap-2 p-3 text-left">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-gray-900">{fechaCorta(c.fechaDia)} {c.numeroPedido && <span className="text-xs text-gray-400">· Nº {c.numeroPedido}</span>}</div>
                    <div className="text-xs text-gray-500">{c.cantClientes} cliente(s) · {c.totalItems} u · {fmt(c.total)}</div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${abierto === c.id ? 'rotate-180' : ''}`} />
                </button>
                {abierto === c.id && (
                  <div className="px-3 pb-3 border-t bg-gray-50">
                    {cargandoDet === c.id ? (
                      <p className="text-xs text-gray-400 py-2">Cargando detalle…</p>
                    ) : det ? (
                      <>
                        <p className="text-xs font-bold text-gray-600 mt-2 mb-1">Clientes</p>
                        {det.clientes.length === 0 ? <p className="text-xs text-gray-400">Sin desglose por cliente.</p> : det.clientes.map((cl, i) => (
                          <div key={i} className="text-xs py-1">
                            <span className="font-bold">{cl.nombre}</span>{cl.localidad ? ` · ${cl.localidad}` : ''}
                            <span className="text-gray-500"> ({cl.detalle.reduce((s,d)=>s+d.cantidad,0)} u)</span>
                          </div>
                        ))}
                        {/* Sobrante: lo que se pidió de más (stock propio) */}
                        {det.articulos.some(a => a.sobrante > 0) && (
                          <>
                            <p className="text-xs font-bold text-gray-600 mt-3 mb-1">Te sobra en depósito</p>
                            {det.articulos.filter(a => a.sobrante > 0).map((a, i) => (
                              <div key={i} className="flex justify-between text-xs py-1">
                                <span className="text-gray-600 truncate pr-2">{nombreProd(a.codigoArticulo)}</span>
                                <span className="font-bold flex-shrink-0">{a.sobrante} u</span>
                              </div>
                            ))}
                          </>
                        )}
                        <button onClick={() => imprimirRemitos(c)}
                          className="mt-3 w-full py-2 rounded-lg font-bold text-white flex items-center justify-center gap-2"
                          style={{ backgroundColor: VERDE_REV.principal }}>
                          <Download className="w-4 h-4" /> Imprimir remitos (PDF)
                        </button>
                        <p className="text-[11px] text-gray-400 mt-1 text-center">Un remito por cliente + hoja de sobrante. Elegí "Guardar como PDF" en el diálogo de impresión.</p>
                      </>
                    ) : <p className="text-xs text-gray-400 py-2">No se pudo cargar el detalle.</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ModuloRevendedor({ usuario, productos, pestanaInicial, onLevantar, onCerrar }) {
  // pestanaInicial: 'menu' (por defecto), 'pedido' (levantar) o 'estadisticas'.
  const seccionInicial = (pestanaInicial === 'pedido' || pestanaInicial === 'estadisticas') ? 'pedido' : 'menu';
  const [seccion, setSeccion] = useState(seccionInicial);   // 'menu' | 'clientes' | 'margenes' | 'pedido'
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Formulario (alta/edición)
  const [editando, setEditando] = useState(null);   // null = alta; objeto = edición
  const [fNombre, setFNombre] = useState('');
  const [fProvincia, setFProvincia] = useState('');
  const [fLocalidad, setFLocalidad] = useState('');
  const [fDireccion, setFDireccion] = useState('');
  const [fTelefono, setFTelefono] = useState('');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Autocompletado de localidad (Georef vía backend)
  const [sugerencias, setSugerencias] = useState([]);
  const [buscandoLoc, setBuscandoLoc] = useState(false);
  const debounceRef = useRef(null);

  const [confirmarBorrar, setConfirmarBorrar] = useState(null); // cliente a borrar

  // Cargar la cartera al entrar a la sección "clientes"
  useEffect(() => {
    if (seccion !== 'clientes') return;
    cargarClientes();
    // eslint-disable-next-line
  }, [seccion]);

  async function cargarClientes() {
    setCargando(true); setError('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/revendedor/clientes`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: usuario.token })
      });
      const data = await r.json();
      if (data.ok) setClientes(data.clientes || []);
      else setError(data.motivo || 'No se pudieron cargar tus clientes.');
    } catch (e) {
      setError('No se pudo conectar. Revisá tu internet.');
    } finally { setCargando(false); }
  }

  // Buscar localidades cuando el revendedor escribe (con provincia elegida)
  function onCambioLocalidad(texto) {
    setFLocalidad(texto);
    setSugerencias([]);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!fProvincia || texto.trim().length < 2) return;
    debounceRef.current = setTimeout(async () => {
      setBuscandoLoc(true);
      try {
        const url = `${BACKEND_URL}/api/localidades?provincia=${encodeURIComponent(fProvincia)}&q=${encodeURIComponent(texto.trim())}`;
        const r = await fetch(url);
        const data = await r.json();
        setSugerencias(data.localidades || []);
      } catch (e) { setSugerencias([]); }
      finally { setBuscandoLoc(false); }
    }, 300);
  }

  function abrirAlta() {
    setEditando(null);
    setFNombre(''); setFProvincia(''); setFLocalidad(''); setFDireccion(''); setFTelefono('');
    setSugerencias([]); setError(''); setMostrarForm(true);
  }

  function abrirEdicion(c) {
    setEditando(c);
    setFNombre(c.nombre || ''); setFProvincia(c.provincia || '');
    setFLocalidad(c.localidad || ''); setFDireccion(c.direccion || '');
    setFTelefono(c.telefono || '');
    setSugerencias([]); setError(''); setMostrarForm(true);
  }

  async function guardarCliente() {
    setError('');
    if (!fNombre.trim())    { setError('El nombre es obligatorio.'); return; }
    if (!fProvincia.trim()) { setError('Elegí la provincia.'); return; }
    if (!fLocalidad.trim()) { setError('Ingresá la localidad.'); return; }
    if (!fDireccion.trim()) { setError('Ingresá la dirección.'); return; }
    setGuardando(true);
    try {
      const esEdicion = !!editando;
      const url = esEdicion
        ? `${BACKEND_URL}/api/revendedor/clientes/editar`
        : `${BACKEND_URL}/api/revendedor/clientes/crear`;
      const cuerpo = {
        token: usuario.token,
        nombre: fNombre.trim(), provincia: fProvincia.trim(),
        localidad: fLocalidad.trim(), direccion: fDireccion.trim(),
        telefono: fTelefono.trim()
      };
      if (esEdicion) cuerpo.id = editando.id;
      const r = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cuerpo)
      });
      const data = await r.json();
      if (data.ok) { setMostrarForm(false); cargarClientes(); }
      else setError(data.motivo || 'No se pudo guardar.');
    } catch (e) {
      setError('No se pudo conectar. Revisá tu internet.');
    } finally { setGuardando(false); }
  }

  async function borrarCliente(c) {
    setConfirmarBorrar(null);
    try {
      const r = await fetch(`${BACKEND_URL}/api/revendedor/clientes/borrar`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: usuario.token, id: c.id })
      });
      const data = await r.json();
      if (data.ok) cargarClientes();
      else setError(data.motivo || 'No se pudo borrar.');
    } catch (e) { setError('No se pudo conectar.'); }
  }

  const inputCls = "w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500";

  const tituloSeccion = seccion === 'menu' ? 'MÓDULO REVENDEDOR'
    : seccion === 'clientes' ? 'MIS CLIENTES'
    : seccion === 'margenes' ? 'MÁRGENES'
    : seccion === 'pedido' ? 'LEVANTAR PEDIDO'
    : seccion === 'consolidar' ? 'CONSOLIDAR'
    : seccion === 'historial' ? 'MIS CONSOLIDADOS' : 'MÓDULO REVENDEDOR';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] flex flex-col" style={{ boxShadow: `0 0 0 3px ${VERDE_REV.claro}` }}>
        {/* Encabezado — VERDE para distinguir el modo revendedor */}
        <div className="flex items-center justify-between p-4 border-b" style={{ backgroundColor: VERDE_REV.principal, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
          <h2 className="text-xl font-black flex items-center gap-2" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>
            <Users className="w-5 h-5" />
            {tituloSeccion}
          </h2>
          <button onClick={onCerrar}><X className="w-6 h-6" /></button>
        </div>

        {/* MENÚ del módulo */}
        {seccion === 'menu' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ backgroundColor: VERDE_REV.fondo }}>
            <p className="text-sm text-gray-600 mb-2">Elegí qué querés hacer:</p>
            <button onClick={() => setSeccion('clientes')}
              className="w-full flex items-center gap-3 p-4 rounded-lg border-2 bg-white hover:bg-gray-50 transition-colors text-left"
              style={{ borderColor: VERDE_REV.principal }}>
              <Users className="w-6 h-6" style={{ color: VERDE_REV.principal }} />
              <div>
                <div className="font-bold" style={{ color: VERDE_REV.principal }}>Mis clientes</div>
                <div className="text-xs text-gray-500">Cargá y administrá tu cartera de clientes</div>
              </div>
            </button>
            <button onClick={() => setSeccion('margenes')}
              className="w-full flex items-center gap-3 p-4 rounded-lg border-2 bg-white hover:bg-gray-50 transition-colors text-left"
              style={{ borderColor: VERDE_REV.principal }}>
              <Settings className="w-6 h-6" style={{ color: VERDE_REV.principal }} />
              <div>
                <div className="font-bold" style={{ color: VERDE_REV.principal }}>Márgenes</div>
                <div className="text-xs text-gray-500">Definí tus ganancias por producto, marca o cliente</div>
              </div>
            </button>
            <button onClick={() => setSeccion('pedido')}
              className="w-full flex items-center gap-3 p-4 rounded-lg border-2 bg-white hover:bg-gray-50 transition-colors text-left"
              style={{ borderColor: VERDE_REV.principal }}>
              <ClipboardList className="w-6 h-6" style={{ color: VERDE_REV.principal }} />
              <div>
                <div className="font-bold" style={{ color: VERDE_REV.principal }}>Levantar pedido</div>
                <div className="text-xs text-gray-500">Tomá pedidos a tus clientes con tu precio</div>
              </div>
            </button>
            <button onClick={() => setSeccion('consolidar')}
              className="w-full flex items-center gap-3 p-4 rounded-lg border-2 bg-white hover:bg-gray-50 transition-colors text-left"
              style={{ borderColor: VERDE_REV.principal }}>
              <Package className="w-6 h-6" style={{ color: VERDE_REV.principal }} />
              <div>
                <div className="font-bold" style={{ color: VERDE_REV.principal }}>Consolidar y enviar a San-Ras</div>
                <div className="text-xs text-gray-500">Juntá los pedidos de tus clientes y mandalos</div>
              </div>
            </button>
            <button onClick={() => setSeccion('historial')}
              className="w-full flex items-center gap-3 p-4 rounded-lg border-2 bg-white hover:bg-gray-50 transition-colors text-left"
              style={{ borderColor: VERDE_REV.principal }}>
              <ClipboardList className="w-6 h-6" style={{ color: VERDE_REV.principal }} />
              <div>
                <div className="font-bold" style={{ color: VERDE_REV.principal }}>Mis consolidados</div>
                <div className="text-xs text-gray-500">Lo que ya enviaste y lo que te sobra en depósito</div>
              </div>
            </button>
          </div>
        )}

        {/* SECCIÓN consolidar (R4) */}
        {seccion === 'consolidar' && (
          <>
            <div className="flex items-center gap-2 p-3 border-b">
              <button onClick={() => setSeccion('menu')} className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" /> Volver
              </button>
            </div>
            <SeccionConsolidar usuario={usuario} productos={productos} onEnviado={() => {}} />
          </>
        )}

        {/* SECCIÓN mis consolidados (R4) */}
        {seccion === 'historial' && (
          <>
            <div className="flex items-center gap-2 p-3 border-b">
              <button onClick={() => setSeccion('menu')} className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" /> Volver
              </button>
            </div>
            <SeccionMisConsolidados usuario={usuario} productos={productos} />
          </>
        )}

        {/* SECCIÓN levantar pedido (R3) */}
        {seccion === 'pedido' && (
          <>
            <div className="flex items-center gap-2 p-3 border-b">
              <button onClick={() => setSeccion('menu')} className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" /> Volver
              </button>
            </div>
            <SeccionLevantarPedido usuario={usuario} productos={productos} onLevantar={onLevantar} vistaInicial={pestanaInicial === 'estadisticas' ? 'estadisticas' : 'clientes'} />
          </>
        )}

        {/* SECCIÓN clientes */}
        {seccion === 'clientes' && (
          <>
            <div className="flex items-center gap-2 p-3 border-b">
              <button onClick={() => setSeccion('menu')} className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" /> Volver
              </button>
              <button onClick={abrirAlta} className="ml-auto flex items-center gap-1 text-white text-sm font-bold px-3 py-2 rounded-lg" style={{ backgroundColor: COLORS.azul }}>
                <Plus className="w-4 h-4" /> Agregar cliente
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {error && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}
              {cargando ? (
                <div className="text-center py-12 text-gray-500">Cargando tus clientes…</div>
              ) : clientes.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Todavía no cargaste clientes</p>
                  <p className="text-gray-400 text-sm mt-1">Tocá "Agregar cliente" para empezar.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {clientes.map(c => (
                    <div key={c.id} className="border rounded-lg p-3 flex items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-gray-900">{c.nombre}</div>
                        <div className="text-sm text-gray-600">{c.localidad}{c.provincia ? `, ${c.provincia}` : ''}</div>
                        <div className="text-sm text-gray-500">{c.direccion}</div>
                        {c.telefono && <div className="text-sm text-gray-500">Tel: {c.telefono}</div>}
                      </div>
                      <button onClick={() => abrirEdicion(c)} className="p-2 text-gray-500 hover:text-blue-600" title="Editar">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setConfirmarBorrar(c)} className="p-2 text-gray-500 hover:text-red-600" title="Borrar">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <p className="text-center text-xs text-gray-400 pt-2">{clientes.length} cliente{clientes.length !== 1 ? 's' : ''}</p>
                </div>
              )}
            </div>
          </>
        )}

        {/* SECCIÓN márgenes */}
        {seccion === 'margenes' && (
          <>
            <div className="flex items-center gap-2 p-3 border-b">
              <button onClick={() => setSeccion('menu')} className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" /> Volver
              </button>
            </div>
            <SeccionMargenes usuario={usuario} productos={productos} />
          </>
        )}
      </div>

      {/* Formulario alta/edición (modal encima) */}
      {mostrarForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4" onClick={() => !guardando && setMostrarForm(false)}>
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ backgroundColor: COLORS.azul, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
              <h3 className="font-black" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>
                {editando ? 'EDITAR CLIENTE' : 'NUEVO CLIENTE'}
              </h3>
              <button onClick={() => !guardando && setMostrarForm(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre <span className="text-red-500">*</span></label>
                <input type="text" value={fNombre} onChange={e => setFNombre(e.target.value)} placeholder="Nombre del cliente" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Provincia <span className="text-red-500">*</span></label>
                <select value={fProvincia} onChange={e => { setFProvincia(e.target.value); setFLocalidad(''); setSugerencias([]); }} className={inputCls}>
                  <option value="">Elegí la provincia…</option>
                  {PROVINCIAS_AR.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Localidad <span className="text-red-500">*</span></label>
                <input type="text" value={fLocalidad} onChange={e => onCambioLocalidad(e.target.value)}
                  disabled={!fProvincia}
                  placeholder={fProvincia ? 'Empezá a escribir…' : 'Elegí primero la provincia'}
                  className={inputCls + (!fProvincia ? ' bg-gray-100 text-gray-400' : '')} autoComplete="off" />
                {buscandoLoc && <div className="text-xs text-gray-400 mt-1">Buscando…</div>}
                {sugerencias.length > 0 && (
                  <div className="absolute z-10 left-0 right-0 bg-white border rounded-lg mt-1 shadow-lg max-h-48 overflow-y-auto">
                    {sugerencias.map((s, i) => (
                      <button key={i} onClick={() => { setFLocalidad(s); setSugerencias([]); }}
                        className="block w-full text-left px-3 py-2 hover:bg-gray-100 text-sm">{s}</button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección <span className="text-red-500">*</span></label>
                <input type="text" value={fDireccion} onChange={e => setFDireccion(e.target.value)} placeholder="Calle y número" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono <span className="text-gray-400">(opcional)</span></label>
                <input type="text" value={fTelefono} onChange={e => setFTelefono(e.target.value)} placeholder="Teléfono de contacto" className={inputCls} />
              </div>
            </div>
            <div className="p-4 border-t flex gap-2">
              <button onClick={() => setMostrarForm(false)} disabled={guardando} className="flex-1 py-3 rounded-lg border border-gray-300 font-bold text-gray-700 hover:bg-gray-50">Cancelar</button>
              <button onClick={guardarCliente} disabled={guardando} className="flex-1 py-3 rounded-lg font-bold text-white" style={{ backgroundColor: COLORS.azul }}>
                {guardando ? 'Guardando…' : (editando ? 'Guardar cambios' : 'Agregar')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmación de borrado */}
      {confirmarBorrar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5">
            <p className="font-bold text-gray-900 mb-1">¿Borrar este cliente?</p>
            <p className="text-sm text-gray-600 mb-4">{confirmarBorrar.nombre} — {confirmarBorrar.localidad}</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmarBorrar(null)} className="flex-1 py-2 rounded-lg border border-gray-300 font-bold text-gray-700 hover:bg-gray-50">No</button>
              <button onClick={() => borrarCliente(confirmarBorrar)} className="flex-1 py-2 rounded-lg font-bold text-white bg-red-600 hover:bg-red-700">Sí, borrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
//  MIS DIRECCIONES — gestión de direcciones de envío del cliente
// ============================================================
function MisDirecciones({ usuario, onCerrar }) {
  const [direcciones, setDirecciones] = useState([]);
  const [ciudades, setCiudades] = useState(CIUDADES_CON_ENVIO);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const [mostrarForm, setMostrarForm] = useState(false);
  const [editando, setEditando] = useState(null);
  const [fEtiqueta, setFEtiqueta] = useState('');
  const [fDireccion, setFDireccion] = useState('');
  const [fCiudad, setFCiudad] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmarBorrar, setConfirmarBorrar] = useState(null);

  useEffect(() => { cargar(); /* eslint-disable-next-line */ }, []);

  async function cargar() {
    setCargando(true); setError('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/direcciones`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: usuario.token })
      });
      const data = await r.json();
      if (data.ok) { setDirecciones(data.direcciones || []); if (data.ciudades) setCiudades(data.ciudades); }
      else setError(data.motivo || 'No se pudieron cargar tus direcciones.');
    } catch (e) { setError('No se pudo conectar. Revisá tu internet.'); }
    finally { setCargando(false); }
  }

  function abrirAlta() {
    setEditando(null); setFEtiqueta(''); setFDireccion(''); setFCiudad('');
    setError(''); setMostrarForm(true);
  }
  function abrirEdicion(d) {
    setEditando(d); setFEtiqueta(d.etiqueta || ''); setFDireccion(d.direccion || '');
    setFCiudad(d.ciudad || ''); setError(''); setMostrarForm(true);
  }

  async function guardar() {
    setError('');
    if (!fDireccion.trim()) { setError('Ingresá la dirección (calle y número).'); return; }
    if (!fCiudad)           { setError('Elegí la ciudad.'); return; }
    setGuardando(true);
    try {
      const esEd = !!editando;
      const url = esEd ? `${BACKEND_URL}/api/direcciones/editar` : `${BACKEND_URL}/api/direcciones/crear`;
      const cuerpo = { token: usuario.token, etiqueta: fEtiqueta.trim(), direccion: fDireccion.trim(), ciudad: fCiudad };
      if (esEd) cuerpo.id = editando.id;
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
      const data = await r.json();
      if (data.ok) { setMostrarForm(false); cargar(); }
      else setError(data.motivo || 'No se pudo guardar.');
    } catch (e) { setError('No se pudo conectar.'); }
    finally { setGuardando(false); }
  }

  async function borrar(d) {
    setConfirmarBorrar(null);
    try {
      const r = await fetch(`${BACKEND_URL}/api/direcciones/borrar`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: usuario.token, id: d.id })
      });
      const data = await r.json();
      if (data.ok) cargar(); else setError(data.motivo || 'No se pudo borrar.');
    } catch (e) { setError('No se pudo conectar.'); }
  }

  async function hacerFavorita(d) {
    try {
      const r = await fetch(`${BACKEND_URL}/api/direcciones/favorita`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: usuario.token, id: d.id })
      });
      const data = await r.json();
      if (data.ok) cargar();
    } catch (e) {}
  }

  const inputCls = "w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b" style={{ backgroundColor: COLORS.azul, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
          <h2 className="text-xl font-black flex items-center gap-2" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>
            <Home className="w-5 h-5" /> MIS DIRECCIONES
          </h2>
          <button onClick={onCerrar}><X className="w-6 h-6" /></button>
        </div>

        <div className="flex items-center gap-2 p-3 border-b">
          <p className="text-xs text-gray-500">Direcciones para tus envíos (Bahía Blanca, Punta Alta o Médanos).</p>
          <button onClick={abrirAlta} className="ml-auto flex items-center gap-1 text-white text-sm font-bold px-3 py-2 rounded-lg" style={{ backgroundColor: COLORS.azul }}>
            <Plus className="w-4 h-4" /> Agregar
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {error && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}
          {cargando ? (
            <div className="text-center py-12 text-gray-500">Cargando…</div>
          ) : direcciones.length === 0 ? (
            <div className="text-center py-12">
              <Home className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Todavía no cargaste direcciones de envío</p>
              <p className="text-gray-400 text-sm mt-1">Tocá "Agregar" para cargar una.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {direcciones.map(d => (
                <div key={d.id} className="border rounded-lg p-3 flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {d.etiqueta && <span className="font-bold text-gray-900">{d.etiqueta}</span>}
                      {d.favorita && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Predeterminada</span>}
                    </div>
                    <div className="text-sm text-gray-700">{d.direccion}</div>
                    <div className="text-sm text-gray-500">{d.ciudad}</div>
                  </div>
                  {!d.favorita && (
                    <button onClick={() => hacerFavorita(d)} className="p-2 text-gray-400 hover:text-green-600" title="Marcar como predeterminada">
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => abrirEdicion(d)} className="p-2 text-gray-500 hover:text-blue-600" title="Editar">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => setConfirmarBorrar(d)} className="p-2 text-gray-500 hover:text-red-600" title="Borrar">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Formulario alta/edición */}
      {mostrarForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4" onClick={() => !guardando && setMostrarForm(false)}>
          <div className="bg-white rounded-xl max-w-md w-full flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ backgroundColor: COLORS.azul, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
              <h3 className="font-black" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>{editando ? 'EDITAR DIRECCIÓN' : 'NUEVA DIRECCIÓN'}</h3>
              <button onClick={() => !guardando && setMostrarForm(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 space-y-3">
              {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la dirección <span className="text-gray-400">(opcional)</span></label>
                <input type="text" value={fEtiqueta} onChange={e => setFEtiqueta(e.target.value)} placeholder="Ej: Local, Depósito, Casa" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dirección <span className="text-red-500">*</span></label>
                <input type="text" value={fDireccion} onChange={e => setFDireccion(e.target.value)} placeholder="Calle y número" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ciudad <span className="text-red-500">*</span></label>
                <select value={fCiudad} onChange={e => setFCiudad(e.target.value)} className={inputCls}>
                  <option value="">Elegí la ciudad…</option>
                  {ciudades.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="p-4 border-t flex gap-2">
              <button onClick={() => setMostrarForm(false)} disabled={guardando} className="flex-1 py-3 rounded-lg border border-gray-300 font-bold text-gray-700 hover:bg-gray-50">Cancelar</button>
              <button onClick={guardar} disabled={guardando} className="flex-1 py-3 rounded-lg font-bold text-white" style={{ backgroundColor: COLORS.azul }}>
                {guardando ? 'Guardando…' : (editando ? 'Guardar' : 'Agregar')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmar borrado */}
      {confirmarBorrar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5">
            <p className="font-bold text-gray-900 mb-1">¿Borrar esta dirección?</p>
            <p className="text-sm text-gray-600 mb-4">{confirmarBorrar.direccion} — {confirmarBorrar.ciudad}</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmarBorrar(null)} className="flex-1 py-2 rounded-lg border border-gray-300 font-bold text-gray-700 hover:bg-gray-50">No</button>
              <button onClick={() => borrar(confirmarBorrar)} className="flex-1 py-2 rounded-lg font-bold text-white bg-red-600 hover:bg-red-700">Sí, borrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
//  PANEL DE ADMINISTRACIÓN (acceso por ?panel=<clave-secreta>)
// ============================================================
function PanelAdmin() {
  const [clave, setClave] = useState('');
  const [entrado, setEntrado] = useState(false);
  const [errorClave, setErrorClave] = useState('');
  const [verificando, setVerificando] = useState(false);

  // Búsqueda de cliente
  const [codigoBusca, setCodigoBusca] = useState('');
  const [cliente, setCliente] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [errorBusca, setErrorBusca] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Lista de excepciones cargadas
  const [excepciones, setExcepciones] = useState([]);

  // Límite de consolidados del revendedor (R4)
  const [limiteGeneral, setLimiteGeneral] = useState('');
  const [excLimite, setExcLimite] = useState([]);       // excepciones por revendedor
  const [codRev, setCodRev] = useState('');
  const [limRev, setLimRev] = useState('');
  const [msgLimite, setMsgLimite] = useState('');

  // Vendedores (V1)
  const [vendedores, setVendedores] = useState([]);
  const [vendForm, setVendForm] = useState({ id: null, usuario: '', password: '', nombre: '', codigoOperador: '', activo: true });
  const [msgVend, setMsgVend] = useState('');
  const [carteraDe, setCarteraDe] = useState(null);     // id del vendedor cuya cartera se está viendo
  const [cartera, setCartera] = useState([]);
  const [codClienteNuevo, setCodClienteNuevo] = useState('');
  const [msgCartera, setMsgCartera] = useState('');

  async function entrar() {
    setErrorClave(''); setVerificando(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/verificar`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave })
      });
      const data = await r.json();
      if (data.ok) { setEntrado(true); cargarExcepciones(); cargarLimites(); cargarVendedores(); }
      else setErrorClave(data.motivo || 'Clave incorrecta.');
    } catch (e) { setErrorClave('No se pudo conectar.'); }
    finally { setVerificando(false); }
  }

  // --- Vendedores (V1) ---
  async function cargarVendedores() {
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/vendedores`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave })
      });
      const data = await r.json();
      if (data.ok) setVendedores(data.vendedores || []);
    } catch (e) {}
  }

  function editarVendedor(v) {
    setVendForm({ id: v.id, usuario: v.usuario, password: '', nombre: v.nombre, codigoOperador: v.codigoOperador || '', activo: v.activo });
    setMsgVend('');
  }
  function nuevoVendedor() {
    setVendForm({ id: null, usuario: '', password: '', nombre: '', codigoOperador: '', activo: true });
    setMsgVend('');
  }

  async function guardarVendedor() {
    setMsgVend('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/vendedores/guardar`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, ...vendForm })
      });
      const data = await r.json();
      if (data.ok) { setMsgVend('Vendedor guardado.'); nuevoVendedor(); cargarVendedores(); }
      else setMsgVend(data.motivo || 'No se pudo guardar.');
    } catch (e) { setMsgVend('No se pudo conectar.'); }
  }

  async function borrarVendedor(id) {
    if (!window.confirm('¿Borrar este vendedor y su cartera? No se puede deshacer.')) return;
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/vendedores/borrar`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id })
      });
      const data = await r.json();
      if (data.ok) { if (carteraDe === id) { setCarteraDe(null); setCartera([]); } cargarVendedores(); }
    } catch (e) {}
  }

  async function verCartera(id) {
    if (carteraDe === id) { setCarteraDe(null); setCartera([]); return; }
    setCarteraDe(id); setMsgCartera(''); setCodClienteNuevo('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/vendedores/cartera`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id })
      });
      const data = await r.json();
      if (data.ok) setCartera(data.clientes || []);
    } catch (e) {}
  }

  async function asignarCliente() {
    setMsgCartera('');
    const cod = codClienteNuevo.trim();
    if (!cod) { setMsgCartera('Ingresá un código de cliente.'); return; }
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/vendedores/asignar-cliente`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id: carteraDe, codigoCliente: cod })
      });
      const data = await r.json();
      if (data.ok) { setMsgCartera(`Agregado: ${data.cliente.nombre} (lista ${data.cliente.lista}).`); setCodClienteNuevo(''); verCarteraRefrescar(carteraDe); }
      else setMsgCartera(data.motivo || 'No se pudo asignar.');
    } catch (e) { setMsgCartera('No se pudo conectar.'); }
  }

  async function verCarteraRefrescar(id) {
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/vendedores/cartera`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id })
      });
      const data = await r.json();
      if (data.ok) setCartera(data.clientes || []);
    } catch (e) {}
  }

  async function quitarCliente(cod) {
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/vendedores/quitar-cliente`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id: carteraDe, codigoCliente: cod })
      });
      const data = await r.json();
      if (data.ok) verCarteraRefrescar(carteraDe);
    } catch (e) {}
  }

  async function cargarLimites() {
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/limite-rev`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave })
      });
      const data = await r.json();
      if (data.ok) { setLimiteGeneral(String(data.general)); setExcLimite(data.excepciones || []); }
    } catch (e) {}
  }

  async function guardarLimiteGeneral() {
    setMsgLimite('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/limite-rev/general`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, limite: limiteGeneral })
      });
      const data = await r.json();
      if (data.ok) { setMsgLimite('Límite general guardado.'); cargarLimites(); }
      else setMsgLimite(data.motivo || 'No se pudo guardar.');
    } catch (e) { setMsgLimite('No se pudo conectar.'); }
  }

  async function guardarExcLimite(quitar) {
    setMsgLimite('');
    if (!codRev.trim()) { setMsgLimite('Ingresá el código del revendedor.'); return; }
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/limite-rev/excepcion`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, codigo: codRev.trim(), limite: quitar ? '' : limRev })
      });
      const data = await r.json();
      if (data.ok) { setMsgLimite(quitar ? 'Excepción quitada.' : 'Excepción guardada.'); setCodRev(''); setLimRev(''); cargarLimites(); }
      else setMsgLimite(data.motivo || 'No se pudo guardar.');
    } catch (e) { setMsgLimite('No se pudo conectar.'); }
  }

  async function cargarExcepciones() {
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/excepciones`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave })
      });
      const data = await r.json();
      if (data.ok) setExcepciones(data.excepciones || []);
    } catch (e) {}
  }

  async function buscar() {
    setErrorBusca(''); setMensaje(''); setCliente(null);
    if (!codigoBusca.trim()) { setErrorBusca('Ingresá un código de cliente.'); return; }
    setBuscando(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/buscar-cliente`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, codigo: codigoBusca.trim() })
      });
      const data = await r.json();
      if (data.ok) setCliente(data.cliente);
      else setErrorBusca(data.motivo || 'No se encontró.');
    } catch (e) { setErrorBusca('No se pudo conectar.'); }
    finally { setBuscando(false); }
  }

  async function fijar(habilitado) {
    if (!cliente) return;
    setMensaje('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/excepcion/fijar`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, codigo: cliente.codigo, habilitado })
      });
      const data = await r.json();
      if (data.ok) { setMensaje(habilitado ? 'Envío habilitado para este cliente.' : 'Envío bloqueado para este cliente.'); buscar(); cargarExcepciones(); }
      else setMensaje(data.motivo || 'No se pudo guardar.');
    } catch (e) { setMensaje('No se pudo conectar.'); }
  }

  async function quitar() {
    if (!cliente) return;
    setMensaje('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/admin/excepcion/quitar`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, codigo: cliente.codigo })
      });
      const data = await r.json();
      if (data.ok) { setMensaje('Se quitó la excepción. Vuelve a la regla por lista.'); buscar(); cargarExcepciones(); }
    } catch (e) { setMensaje('No se pudo conectar.'); }
  }

  const inputCls = "w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500";

  // Pantalla de clave
  if (!entrado) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: COLORS.azul }}>
        <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
          <h1 className="text-2xl font-black mb-1" style={{ color: COLORS.azulTexto, fontFamily: 'Impact, "Arial Black", sans-serif' }}>PANEL SAN-RAS</h1>
          <p className="text-gray-500 text-sm mb-4">Ingresá la clave de administración.</p>
          {errorClave && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{errorClave}</div>}
          <input type="password" value={clave} onChange={e => setClave(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && entrar()}
            placeholder="Clave de admin" className={inputCls} autoFocus />
          <button onClick={entrar} disabled={verificando}
            className="w-full mt-3 py-3 rounded-lg font-bold text-white" style={{ backgroundColor: COLORS.azul }}>
            {verificando ? 'Verificando…' : 'Entrar'}
          </button>
        </div>
      </div>
    );
  }

  // Panel ya adentro
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-6 h-6" style={{ color: COLORS.azulTexto }} />
          <h1 className="text-2xl font-black" style={{ color: COLORS.azulTexto, fontFamily: 'Impact, "Arial Black", sans-serif' }}>ADMINISTRACIÓN</h1>
        </div>

        {/* Envío por cliente */}
        <div className="bg-white rounded-xl shadow p-4 mb-4">
          <h2 className="font-bold mb-1" style={{ color: COLORS.azulTexto }}>Envío por cliente</h2>
          <p className="text-xs text-gray-500 mb-3">Habilitá o bloqueá el envío de un cliente puntual, más allá de su lista.</p>
          <div className="flex gap-2">
            <input type="text" value={codigoBusca} onChange={e => setCodigoBusca(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && buscar()}
              placeholder="Código de cliente (ej: 82)" className={inputCls} />
            <button onClick={buscar} disabled={buscando}
              className="px-5 rounded-lg font-bold text-white whitespace-nowrap" style={{ backgroundColor: COLORS.azul }}>
              {buscando ? '…' : 'Buscar'}
            </button>
          </div>
          {errorBusca && <div className="mt-3 text-sm text-red-600 bg-red-50 p-2 rounded">{errorBusca}</div>}

          {cliente && (
            <div className="mt-4 border rounded-lg p-4">
              <div className="font-bold text-gray-900">{cliente.nombre}</div>
              <div className="text-sm text-gray-600">Código {cliente.codigo} · Lista {cliente.lista}</div>
              <div className="mt-2 text-sm">
                Estado de envío:{' '}
                <span className="font-bold" style={{ color: cliente.puedeEnvio ? '#16a34a' : '#dc2626' }}>
                  {cliente.puedeEnvio ? 'HABILITADO' : 'NO disponible'}
                </span>
                {cliente.excepcion !== null && (
                  <span className="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">excepción manual</span>
                )}
                {cliente.excepcion === null && (
                  <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">por su lista</span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                <button onClick={() => fijar(true)} className="px-3 py-2 rounded-lg text-sm font-bold text-white bg-green-600 hover:bg-green-700">Habilitar envío</button>
                <button onClick={() => fijar(false)} className="px-3 py-2 rounded-lg text-sm font-bold text-white bg-red-600 hover:bg-red-700">Bloquear envío</button>
                {cliente.excepcion !== null && (
                  <button onClick={quitar} className="px-3 py-2 rounded-lg text-sm font-bold border border-gray-300 text-gray-700 hover:bg-gray-50">Quitar excepción</button>
                )}
              </div>
              {mensaje && <div className="mt-3 text-sm text-gray-700 bg-gray-100 p-2 rounded">{mensaje}</div>}
            </div>
          )}
        </div>

        {/* Excepciones cargadas */}
        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="font-bold mb-3" style={{ color: COLORS.azulTexto }}>Excepciones cargadas ({excepciones.length})</h2>
          {excepciones.length === 0 ? (
            <p className="text-sm text-gray-400">Todavía no hay excepciones. Todo funciona por la regla de lista.</p>
          ) : (
            <div className="space-y-2">
              {excepciones.map(e => (
                <div key={e.codigo} className="flex items-center gap-2 border rounded-lg p-2 text-sm">
                  <span className="font-bold">Cód. {e.codigo}</span>
                  <span className="font-bold" style={{ color: e.habilitado ? '#16a34a' : '#dc2626' }}>
                    {e.habilitado ? 'Envío habilitado' : 'Envío bloqueado'}
                  </span>
                  <button onClick={() => { setCodigoBusca(e.codigo); setTimeout(buscar, 0); }}
                    className="ml-auto text-blue-600 hover:underline">ver</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Límite de consolidados del revendedor (R4) */}
        <div className="bg-white rounded-xl shadow p-4 mt-4">
          <h2 className="font-bold mb-1" style={{ color: COLORS.azulTexto }}>Límite de consolidados por día (revendedores)</h2>
          <p className="text-xs text-gray-500 mb-3">Cuántos consolidados puede mandar un revendedor por día. El límite general vale para todos; podés ponerle una excepción a uno puntual.</p>

          {msgLimite && <div className="mb-3 text-sm text-gray-700 bg-gray-100 p-2 rounded">{msgLimite}</div>}

          {/* General */}
          <div className="flex items-end gap-2 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Límite general</label>
              <input type="number" min="1" max="50" value={limiteGeneral} onChange={e => setLimiteGeneral(e.target.value)}
                className="w-24 px-3 py-2 rounded-lg border border-gray-300" />
            </div>
            <button onClick={guardarLimiteGeneral} className="px-3 py-2 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: COLORS.azul }}>Guardar</button>
          </div>

          {/* Excepción por revendedor */}
          <div className="border-t pt-3">
            <p className="text-xs font-bold text-gray-600 mb-2">Excepción para un revendedor</p>
            <div className="flex flex-wrap items-end gap-2">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Código del revendedor</label>
                <input type="text" value={codRev} onChange={e => setCodRev(e.target.value)} placeholder="Ej: 1234"
                  className="w-32 px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Su límite</label>
                <input type="number" min="1" max="50" value={limRev} onChange={e => setLimRev(e.target.value)}
                  className="w-24 px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <button onClick={() => guardarExcLimite(false)} className="px-3 py-2 rounded-lg text-sm font-bold text-white bg-green-600 hover:bg-green-700">Guardar</button>
              <button onClick={() => guardarExcLimite(true)} className="px-3 py-2 rounded-lg text-sm font-bold border border-gray-300 text-gray-700 hover:bg-gray-50">Quitar</button>
            </div>

            {excLimite.length > 0 && (
              <div className="mt-3 space-y-2">
                {excLimite.map(e => (
                  <div key={e.codigo} className="flex items-center gap-2 border rounded-lg p-2 text-sm">
                    <span className="font-bold">Cód. {e.codigo}</span>
                    <span className="text-gray-600">{e.limite} por día</span>
                    {e.nota && <span className="text-xs text-gray-400">· {e.nota}</span>}
                    <button onClick={() => { setCodRev(e.codigo); setLimRev(String(e.limite)); }} className="ml-auto text-blue-600 hover:underline">editar</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ===== VENDEDORES (V1) ===== */}
          <div className="bg-white rounded-xl shadow p-4 mt-4">
            <h2 className="font-bold mb-1" style={{ color: COLORS.azulTexto }}>Vendedores</h2>
            <p className="text-xs text-gray-500 mb-3">Cuentas de los vendedores de San-Ras. Cada uno entra con su usuario y ve solo los clientes que le asignes. El código de operador es el que tiene en Flexxus (así el pedido queda a su nombre).</p>

            {msgVend && <div className="mb-3 text-sm text-gray-700 bg-gray-100 p-2 rounded">{msgVend}</div>}

            {/* Formulario alta/edición */}
            <div className="border rounded-lg p-3 mb-4">
              <p className="text-xs font-bold text-gray-600 mb-2">{vendForm.id ? 'Editar vendedor' : 'Nuevo vendedor'}</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Nombre</label>
                  <input type="text" value={vendForm.nombre} onChange={e => setVendForm({ ...vendForm, nombre: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300" placeholder="Juan Pérez" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Usuario (para entrar)</label>
                  <input type="text" value={vendForm.usuario} onChange={e => setVendForm({ ...vendForm, usuario: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300" placeholder="juan" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">{vendForm.id ? 'Nueva contraseña (opcional)' : 'Contraseña'}</label>
                  <input type="text" value={vendForm.password} onChange={e => setVendForm({ ...vendForm, password: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300" placeholder={vendForm.id ? 'dejar vacío = no cambia' : 'mín. 4 caracteres'} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Código operador (Flexxus)</label>
                  <input type="text" value={vendForm.codigoOperador} onChange={e => setVendForm({ ...vendForm, codigoOperador: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300" placeholder="88888" />
                </div>
              </div>
              {vendForm.id && (
                <label className="flex items-center gap-2 mt-2 text-sm text-gray-700">
                  <input type="checkbox" checked={vendForm.activo} onChange={e => setVendForm({ ...vendForm, activo: e.target.checked })} />
                  Activo (si lo destildás, no puede entrar)
                </label>
              )}
              <div className="flex gap-2 mt-3">
                <button onClick={guardarVendedor} className="px-3 py-2 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: COLORS.azul }}>
                  {vendForm.id ? 'Guardar cambios' : 'Crear vendedor'}
                </button>
                {vendForm.id && (
                  <button onClick={nuevoVendedor} className="px-3 py-2 rounded-lg text-sm font-bold border border-gray-300 text-gray-700 hover:bg-gray-50">Cancelar</button>
                )}
              </div>
            </div>

            {/* Lista de vendedores */}
            {vendedores.length === 0 ? (
              <p className="text-sm text-gray-400">Todavía no cargaste vendedores.</p>
            ) : (
              <div className="space-y-2">
                {vendedores.map(v => (
                  <div key={v.id} className="border rounded-lg">
                    <div className="flex items-center gap-2 p-3">
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-gray-900">
                          {v.nombre} {!v.activo && <span className="text-xs text-red-600 font-normal">(inactivo)</span>}
                        </div>
                        <div className="text-xs text-gray-500">usuario: {v.usuario} · operador: {v.codigoOperador || '—'}</div>
                      </div>
                      <button onClick={() => verCartera(v.id)} className="text-sm font-bold" style={{ color: COLORS.azulTexto }}>
                        {carteraDe === v.id ? 'Ocultar clientes' : 'Clientes'}
                      </button>
                      <button onClick={() => editarVendedor(v)} className="text-sm text-blue-600 hover:underline">editar</button>
                      <button onClick={() => borrarVendedor(v.id)} className="text-sm text-red-600 hover:underline">borrar</button>
                    </div>

                    {/* Cartera del vendedor */}
                    {carteraDe === v.id && (
                      <div className="px-3 pb-3 border-t bg-gray-50">
                        <p className="text-xs font-bold text-gray-600 mt-2 mb-2">Clientes asignados ({cartera.length})</p>
                        <div className="flex gap-2 mb-2">
                          <input type="text" value={codClienteNuevo} onChange={e => setCodClienteNuevo(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') asignarCliente(); }}
                            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm" placeholder="Código de cliente de Flexxus" />
                          <button onClick={asignarCliente} className="px-3 py-2 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: COLORS.azul }}>Agregar</button>
                        </div>
                        {msgCartera && <div className="text-xs text-gray-600 mb-2">{msgCartera}</div>}
                        {cartera.length === 0 ? (
                          <p className="text-xs text-gray-400">Sin clientes asignados todavía.</p>
                        ) : (
                          <div className="space-y-1">
                            {cartera.map(c => (
                              <div key={c.codigo} className="flex items-center gap-2 bg-white rounded border p-2 text-sm">
                                <span className="font-bold">{c.codigo}</span>
                                <span className="flex-1 truncate">{c.nombre}</span>
                                <span className="text-xs text-gray-500">lista {c.lista}</span>
                                <button onClick={() => quitarCliente(c.codigo)} className="text-red-600 hover:underline text-xs">quitar</button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  AJUSTES — cambiar contraseña
// ============================================================
function Ajustes({ usuario, onCerrar }) {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [nueva2, setNueva2] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState(false);

  async function guardar() {
    setError(''); setOk(false);
    if (!actual) { setError('Ingresá tu contraseña actual.'); return; }
    if (nueva.length < 4) { setError('La nueva contraseña debe tener al menos 4 caracteres.'); return; }
    if (nueva !== nueva2) { setError('Las contraseñas nuevas no coinciden.'); return; }
    setGuardando(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/auth/cambiar-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: usuario.token, passwordActual: actual, passwordNueva: nueva })
      });
      const data = await r.json();
      if (data.ok) { setOk(true); setActual(''); setNueva(''); setNueva2(''); }
      else setError(data.motivo || 'No se pudo cambiar la contraseña.');
    } catch (e) { setError('No se pudo conectar.'); }
    finally { setGuardando(false); }
  }

  const tema = useTema();
  const esOscuro = tema === 'oscuro';
  const [modoPedido, setModoPedido] = useState(() => {
    try { return window.localStorage.getItem('sanras_modo_pedido') === 'rapido' ? 'rapido' : 'fotos'; }
    catch (e) { return 'fotos'; }
  });

  const inputCls = "w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-sm w-full flex flex-col">
        <div className="flex items-center justify-between p-4 border-b" style={{ backgroundColor: COLORS.azul, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
          <h2 className="text-xl font-black flex items-center gap-2" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>
            <Settings className="w-5 h-5" /> AJUSTES
          </h2>
          <button onClick={onCerrar}><X className="w-6 h-6" /></button>
        </div>
        <div className="p-4 space-y-3">
          {/* Apariencia: modo claro/oscuro */}
          <p className="text-sm font-bold flex items-center gap-2" style={{ color: COLORS.azulTexto }}>
            <Settings className="w-4 h-4" /> Apariencia
          </p>
          <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3 border">
            <div>
              <div className="font-semibold text-gray-800">Modo oscuro</div>
              <div className="text-xs text-gray-500">{esOscuro ? 'Activado' : 'Desactivado'}</div>
            </div>
            <button onClick={() => fijarTema(esOscuro ? 'claro' : 'oscuro')}
              className="relative w-14 h-8 rounded-full transition-colors flex-shrink-0"
              style={{ backgroundColor: esOscuro ? COLORS.azul : '#d1d5db' }}
              aria-label="Cambiar modo oscuro">
              <span className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow transition-transform"
                style={{ transform: esOscuro ? 'translateX(24px)' : 'translateX(0)' }} />
            </button>
          </div>

          {/* Modo de pedido por defecto: solo revendedores */}
          {usuario && usuario.lista === 5 && (
            <div className="bg-gray-50 rounded-lg p-3 border">
              <div className="font-semibold text-gray-800 mb-1">Cómo levantar pedidos</div>
              <div className="text-xs text-gray-500 mb-2">Elegí cómo arranca la pantalla al tomarle el pedido a un cliente. Igual lo podés cambiar en el momento con el botón Fotos/Lista.</div>
              <div className="flex gap-2">
                <button onClick={() => { setModoPedido('fotos'); try{window.localStorage.setItem('sanras_modo_pedido','fotos');}catch(e){} }}
                  className="flex-1 py-2 rounded-lg text-sm font-bold border-2"
                  style={modoPedido === 'fotos' ? { backgroundColor: COLORS.azul, color: 'white', borderColor: COLORS.azul } : { borderColor: '#d1d5db', color: '#374151' }}>
                  Fotos (catálogo)
                </button>
                <button onClick={() => { setModoPedido('rapido'); try{window.localStorage.setItem('sanras_modo_pedido','rapido');}catch(e){} }}
                  className="flex-1 py-2 rounded-lg text-sm font-bold border-2"
                  style={modoPedido === 'rapido' ? { backgroundColor: COLORS.azul, color: 'white', borderColor: COLORS.azul } : { borderColor: '#d1d5db', color: '#374151' }}>
                  Lista rápida
                </button>
              </div>
            </div>
          )}

          <div className="border-t pt-3" />

          <p className="text-sm font-bold flex items-center gap-2" style={{ color: COLORS.azulTexto }}>
            <KeyRound className="w-4 h-4" /> Cambiar contraseña
          </p>
          {ok && <div className="text-sm text-green-700 bg-green-50 p-2 rounded">Contraseña cambiada correctamente.</div>}
          {error && <div className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</div>}
          <input type="password" value={actual} onChange={e => setActual(e.target.value)} placeholder="Contraseña actual" className={inputCls} />
          <input type="password" value={nueva} onChange={e => setNueva(e.target.value)} placeholder="Nueva contraseña" className={inputCls} />
          <input type="password" value={nueva2} onChange={e => setNueva2(e.target.value)} placeholder="Repetí la nueva contraseña" className={inputCls} />
          <button onClick={guardar} disabled={guardando} className="w-full py-3 rounded-lg font-bold text-white" style={{ backgroundColor: COLORS.azul }}>
            {guardando ? 'Guardando…' : 'Cambiar contraseña'}
          </button>
        </div>
      </div>
    </div>
  );
}

function CatalogoApp() {
  const [usuario, setUsuario] = useState(null);
  const [productos, setProductos] = useState([]);
  const [yaSincronizo, setYaSincronizo] = useState(false);
  const [progresoCarga, setProgresoCarga] = useState(0);
  const [clientes, setClientes] = useState(clientesEjemplo);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [marcasSeleccionadas, setMarcasSeleccionadas] = useState([]); // array de marcas elegidas con tilde
  const [mostrarMenuMarcas, setMostrarMenuMarcas] = useState(false);
  const [busquedaMarca, setBusquedaMarca] = useState('');
  const [mostrarCarga, setMostrarCarga] = useState(false);
  const [mensajeCarga, setMensajeCarga] = useState('');
  const [carrito, setCarrito] = useState({});
  const [enviandoPedido, setEnviandoPedido] = useState(false);
  const [pedidoOk, setPedidoOk] = useState(null);       // { numero, total, items }
  const [pedidoError, setPedidoError] = useState('');
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [mostrarMisPedidos, setMostrarMisPedidos] = useState(false);
  const [mostrarRevendedor, setMostrarRevendedor] = useState(false);
  const [mostrarDirecciones, setMostrarDirecciones] = useState(false);
  const [mostrarMenu, setMostrarMenu] = useState(false);
  const [mostrarAjustes, setMostrarAjustes] = useState(false);
  // --- MODO LEVANTAR PEDIDO (R3, Camino A) ---
  // Cuando levantarPara != null, el catálogo se transforma: muestra precios de
  // venta del cliente del revendedor y las cantidades van a su pedido.
  const [levantarPara, setLevantarPara] = useState(null);   // { id, nombre, localidad } o null
  // Vista del modo levantar pedido: 'fotos' (catálogo grande) o 'rapido' (menú desplegable).
  // Arranca con la preferencia guardada en Ajustes.
  const [modoLevantarVista, setModoLevantarVista] = useState(() => {
    try { return window.localStorage.getItem('sanras_modo_pedido') === 'rapido' ? 'rapido' : 'fotos'; }
    catch (e) { return 'fotos'; }
  });
  // Vista del catálogo PROPIO del revendedor (cuando pide para su stock, sin cliente).
  const [modoCatalogoRev, setModoCatalogoRev] = useState(() => {
    try { return window.localStorage.getItem('sanras_modo_pedido') === 'rapido' ? 'rapido' : 'fotos'; }
    catch (e) { return 'fotos'; }
  });
  const [margenesRev, setMargenesRev] = useState([]);        // márgenes del revendedor
  const [itemsPedidoRev, setItemsPedidoRev] = useState({});  // { codigoArticulo: cantidad } del cliente activo
  const [cargandoLevantar, setCargandoLevantar] = useState(false);  // pantalla de carga al entrar a un cliente
  const [mostrarPedidoRev, setMostrarPedidoRev] = useState(false);  // carrito del cliente en modo levantar
  const [pedidoRevGuardado, setPedidoRevGuardado] = useState(null); // {nombre} cuando se muestra "pedido guardado"
  const [pestanaRevInicial, setPestanaRevInicial] = useState('menu'); // pestaña con la que abre el módulo
  // Direcciones de envío para elegir en el carrito
  const [direccionesEnvio, setDireccionesEnvio] = useState([]);
  const [direccionElegida, setDireccionElegida] = useState(null); // id de la dirección elegida
  const [cargandoDirecciones, setCargandoDirecciones] = useState(false);
  const [misPedidos, setMisPedidos] = useState([]);
  const [cargandoPedidos, setCargandoPedidos] = useState(false);
  const [pedidoExpandido, setPedidoExpandido] = useState(null);
  const [modoSeleccion, setModoSeleccion] = useState({});
  const [archivosListas, setArchivosListas] = useState({ listas1a4: null, lista5: null });
  const [procesandoListas, setProcesandoListas] = useState(false);
  const [modalidadEntrega, setModalidadEntrega] = useState(''); // '' | 'retiro' | 'envio' (vacío = todavía no eligió)
  const [diaRetiro, setDiaRetiro] = useState('');           // 'YYYY-MM-DD'
  const [observacionesPedido, setObservacionesPedido] = useState('');
  const [feriados, setFeriados] = useState([]);             // ['YYYY-MM-DD', ...]
  const [cargandoBackend, setCargandoBackend] = useState(false);
  const [errorBackend, setErrorBackend] = useState('');
  const fileInputRef = useRef(null);

  // --- Carrito persistente (se guarda por cliente en el navegador) ---
  const claveCarritoGuardado = usuario && usuario.codigo ? `carrito_sanras_${usuario.codigo}` : null;

  // Al entrar un cliente, recuperar su carrito guardado (si hay)
  useEffect(() => {
    if (!claveCarritoGuardado) return;
    try {
      const guardado = window.localStorage.getItem(claveCarritoGuardado);
      if (guardado) {
        const obj = JSON.parse(guardado);
        if (obj && typeof obj === 'object') setCarrito(obj);
      }
    } catch (e) { /* si localStorage no está disponible, seguimos sin recuperar */ }
  }, [claveCarritoGuardado]);

  // Cada vez que cambia el carrito, guardarlo
  useEffect(() => {
    if (!claveCarritoGuardado) return;
    try {
      window.localStorage.setItem(claveCarritoGuardado, JSON.stringify(carrito));
    } catch (e) { /* sin persistencia si falla */ }
  }, [carrito, claveCarritoGuardado]);

  // Cuando el usuario entra, traemos los productos del backend (Flexxus)
  // con el precio de SU lista. Si el backend no responde, quedan los de ejemplo.
  useEffect(() => {
    if (!usuario) return;
    const esPreview = usuario.tipo === 'preview';
    const lista = usuario.lista;
    // En preview no hay lista; en cliente, si no hay lista no cargamos.
    if (!esPreview && !lista) return;

    let cancelado = false;
    setCargandoBackend(true);
    setErrorBackend('');
    setProgresoCarga(10);
    // Volvemos a mostrar la pantalla de carga completa (camioncito) hasta que
    // lleguen los datos frescos. Sin esto, al pasar de previsualización a login
    // real se veía el catálogo viejo con un cartelito chico actualizando precios.
    setYaSincronizo(false);

    const intervalo = setInterval(() => {
      setProgresoCarga(p => (p < 90 ? p + Math.random() * 8 : p));
    }, 200);

    // preview -> sin lista (backend manda sin precios); cliente -> con su lista
    const url = esPreview ? `${BACKEND_URL}/api/catalogo` : `${BACKEND_URL}/api/catalogo?lista=${lista}`;

    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error('El servidor respondió ' + r.status);
        return r.json();
      })
      .then(data => {
        if (cancelado) return;
        if (data && data.ok && Array.isArray(data.productos)) {
          const convertidos = data.productos.map(convertirProductoBackend);
          setProductos(convertidos);
          setProgresoCarga(100);
        } else {
          throw new Error('Respuesta inválida del servidor');
        }
      })
      .catch(err => {
        if (cancelado) return;
        setErrorBackend('No se pudieron cargar los productos actualizados. ' + err.message);
        setProgresoCarga(100);
      })
      .finally(() => {
        clearInterval(intervalo);
        if (!cancelado) {
          setCargandoBackend(false);
          setYaSincronizo(true);
        }
      });

    return () => { cancelado = true; clearInterval(intervalo); };
  }, [usuario]);

  // Cargar feriados (para bloquear en el calendario de retiro)
  useEffect(() => {
    if (!usuario || usuario.tipo === 'preview') return;
    fetch(`${BACKEND_URL}/api/feriados`)
      .then(r => r.json())
      .then(data => { if (data && data.ok) setFeriados(data.feriados || []); })
      .catch(() => {});
  }, [usuario]);

  const listaActual = usuario?.lista;
  const esPreview = usuario?.tipo === 'preview';
  const puedeElegirEnvio = puedeElegirEntrega(usuario);
  // El revendedor (lista 5) puede pedir para su propio stock con menú rápido.
  const esRevendedor = listaActual === 5;
  // ¿Mostrar el toggle Fotos/Lista? Al levantar pedido a un cliente, o cuando
  // el revendedor está en su propio catálogo.
  const puedeToggleVista = !esPreview && (levantarPara || (esRevendedor && !levantarPara));
  // Vista efectiva del catálogo (levantando a cliente vs catálogo propio del rev).
  const vistaActual = levantarPara ? modoLevantarVista : (esRevendedor ? modoCatalogoRev : 'fotos');
  const mostrarMenuRapido = vistaActual === 'rapido' && (levantarPara || esRevendedor);
  // El descuento del 5% solo aplica a Lista 2 cuando RETIRA en local
  const tieneDescuento = listaActual === 2 && modalidadEntrega === 'retiro';

  // Cargar las direcciones de envío del cliente (para elegir en el carrito).
  const cargarDireccionesEnvio = async () => {
    if (!usuario?.token) return;
    setCargandoDirecciones(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/direcciones`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: usuario.token })
      });
      const data = await r.json();
      if (data.ok) {
        setDireccionesEnvio(data.direcciones || []);
        // Pre-seleccionar la favorita (viene primera), si hay y no había una elegida
        const fav = (data.direcciones || []).find(d => d.favorita);
        setDireccionElegida(prev => prev || (fav ? fav.id : null));
      }
    } catch (e) { /* si falla, la lista queda vacía y el cliente carga una */ }
    finally { setCargandoDirecciones(false); }
  };

  // Cuando el cliente elige "envío", traemos sus direcciones.
  useEffect(() => {
    if (modalidadEntrega === 'envio') cargarDireccionesEnvio();
    // eslint-disable-next-line
  }, [modalidadEntrega]);

  const categorias = useMemo(() => {
    return ['Todas', ...new Set(productos.map(p => p.categoria))];
  }, [productos]);

  const productosFiltrados = useMemo(() => {
    const filtrados = productos.filter(p => {
      const texto = busqueda.toLowerCase();
      const coincideBusqueda = p.nombre.toLowerCase().includes(texto) || 
                                p.codigo.toLowerCase().includes(texto) ||
                                (p.marca || '').toLowerCase().includes(texto) ||
                                (p.categoria || '').toLowerCase().includes(texto);
      const coincideCategoria = categoriaActiva === 'Todas' || p.categoria === categoriaActiva;
      const coincideMarca = marcasSeleccionadas.length === 0 || marcasSeleccionadas.includes(p.marca);
      return coincideBusqueda && coincideCategoria && coincideMarca;
    });
    // Orden alfabético por MARCA, y dentro de cada marca por nombre.
    // Los sin marca van al final.
    filtrados.sort((a, b) => {
      const ma = (a.marca || 'ZZZZ').toLowerCase();
      const mb = (b.marca || 'ZZZZ').toLowerCase();
      if (ma !== mb) return ma.localeCompare(mb);
      return (a.nombre || '').localeCompare(b.nombre || '');
    });
    return filtrados;
  }, [productos, busqueda, categoriaActiva, marcasSeleccionadas]);

  // Marcas agrupadas por letra inicial (para el menú desplegable A-B-C...)
  const marcasPorLetra = useMemo(() => {
    const lista = [...new Set(productos.map(p => p.marca).filter(m => m && m.trim() !== ''))];
    lista.sort((a, b) => a.localeCompare(b));
    const grupos = {};
    lista.forEach(marca => {
      const letra = marca.charAt(0).toUpperCase();
      if (!grupos[letra]) grupos[letra] = [];
      grupos[letra].push(marca);
    });
    return grupos;
  }, [productos]);

  const toggleMarca = (marca) => {
    setMarcasSeleccionadas(prev => 
      prev.includes(marca) ? prev.filter(m => m !== marca) : [...prev, marca]
    );
  };

  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(precio);
  };

  // Precio unitario. En modo levantar pedido, es el precio de VENTA del cliente
  // (costo lista 5 + margen por cascada). Fuera de ese modo, el precio normal.
  const obtenerPrecioUnitario = (producto) => {
    const costo = producto.precios[listaActual] || 0;
    if (levantarPara) {
      const pct = resolverMargenFront(margenesRev, String(levantarPara.id), producto.codigo, producto.marca);
      return pct == null ? costo : Math.round(costo * (1 + pct / 100));
    }
    return costo;
  };
  const obtenerPrecioBulto = (producto) => obtenerPrecioUnitario(producto) * (producto.unidadesPorBulto || 1);

  // En modo levantar pedido, los mensajes de empaque (que el backend armó con el
  // COSTO) se recalculan con el precio de VENTA del cliente. Fuera de ese modo,
  // devuelve el empaque original tal cual.
  const empaqueParaMostrar = (producto) => {
    const emp = producto.empaque;
    if (!emp || !levantarPara || emp.avisoFaltaDato) return emp;
    const precioV = obtenerPrecioUnitario(producto);   // precio de venta (unidad)
    const copia = { ...emp };
    if (emp.soloBulto) {
      const u = emp.unidadesPorPaquete;
      if (u) copia.mensajeReferencia = `precio x unidad: $${(precioV / u).toFixed(2)}`;
    } else {
      // mensajePrincipal muestra el precio por unidad; referencia muestra la caja
      copia.mensajePrincipal = `precio x unidad: $${precioV.toFixed(2)}`;
      if (emp.unidadesPorCaja) copia.mensajeReferencia = `Caja cerrada: ${emp.unidadesPorCaja} unidades = $${(precioV * emp.unidadesPorCaja).toFixed(0)}`;
    }
    return copia;
  };

  // --- MODO LEVANTAR PEDIDO (R3) ---
  // Entrar al modo para un cliente del revendedor: carga márgenes + su pedido.
  const entrarLevantarPedido = async (cliente) => {
    setMostrarRevendedor(false);
    setCargandoLevantar(true);
    setLevantarPara(cliente);
    // Respetar la preferencia de modo de pedido elegida en Ajustes.
    try { setModoLevantarVista(window.localStorage.getItem('sanras_modo_pedido') === 'rapido' ? 'rapido' : 'fotos'); } catch (e) {}
    try {
      const [rM, rP] = await Promise.all([
        fetch(`${BACKEND_URL}/api/revendedor/margenes`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) }),
        fetch(`${BACKEND_URL}/api/revendedor/pedidos`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ token: usuario.token }) })
      ]);
      const dM = await rM.json(); const dP = await rP.json();
      if (dM.ok) setMargenesRev(dM.margenes || []);
      const mapa = {};
      if (dP.ok) (dP.items || []).filter(i => i.idClienteFinal === cliente.id).forEach(i => { mapa[i.codigoArticulo] = i.cantidad; });
      setItemsPedidoRev(mapa);
    } catch (e) { /* si falla, igual se puede navegar; queda vacío */ }
    finally { setCargandoLevantar(false); }
  };

  // Salir del modo levantar pedido (volver al catálogo normal del revendedor).
  // Salir del modo levantar y volver al módulo revendedor (pestaña opcional).
  const salirLevantarPedido = (pestana) => {
    const nombre = levantarPara ? levantarPara.nombre : '';
    setLevantarPara(null);
    setItemsPedidoRev({});
    setMostrarPedidoRev(false);
    setPedidoRevGuardado(null);
    if (pestana) { setPestanaRevInicial(pestana); setMostrarRevendedor(true); }
    else { setPestanaRevInicial('menu'); setMostrarRevendedor(true); }
  };

  // "Terminar": muestra la pantalla de "pedido guardado" (neutra, sin costos).
  const terminarLevantarPedido = () => {
    setMostrarPedidoRev(false);
    setPedidoRevGuardado({ nombre: levantarPara ? levantarPara.nombre : '' });
  };

  // Desde la pantalla de éxito: ir al catálogo normal (sin módulo).
  const finLevantarAlCatalogo = () => {
    setLevantarPara(null);
    setItemsPedidoRev({});
    setMostrarPedidoRev(false);
    setPedidoRevGuardado(null);
  };
  // Desde la pantalla de éxito: ir al módulo (en una pestaña).
  const finLevantarAlModulo = (pestana) => {
    setLevantarPara(null);
    setItemsPedidoRev({});
    setMostrarPedidoRev(false);
    setPedidoRevGuardado(null);
    setPestanaRevInicial(pestana || 'menu');
    setMostrarRevendedor(true);
  };

  // Fijar cantidad de un artículo en el pedido del cliente activo (guarda en backend).
  const fijarCantidadRev = async (codigoArticulo, cantidad) => {
    if (!levantarPara) return;
    const cant = Math.max(0, Number(cantidad) || 0);
    setItemsPedidoRev(prev => {
      const n = { ...prev };
      if (cant > 0) n[codigoArticulo] = cant; else delete n[codigoArticulo];
      return n;
    });
    try {
      await fetch(`${BACKEND_URL}/api/revendedor/pedidos/item`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ token: usuario.token, idClienteFinal: levantarPara.id, codigoArticulo, cantidad: cant })
      });
    } catch (e) { /* mejor esfuerzo */ }
  };

  const parsearListas1a4 = async (archivo) => {
    const buffer = await archivo.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const filas = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    
    // Buscar la fila de encabezados: tiene "Código", "Descripción" y al menos "Lista 1"
    let filaHeader = -1;
    for (let i = 0; i < Math.min(filas.length, 25); i++) {
      const fila = (filas[i] || []).map(c => String(c).toLowerCase().trim());
      const tieneCodigo = fila.some(c => c === 'código' || c === 'codigo');
      const tieneDesc = fila.some(c => c.includes('descrip'));
      const tieneLista = fila.some(c => c.includes('lista 1') || c === 'lista1');
      if (tieneCodigo && tieneDesc && tieneLista) {
        filaHeader = i;
        break;
      }
    }
    if (filaHeader === -1) throw new Error('Listas 1-4: no se encontró la fila de encabezados (Código / Descripción / Lista 1...)');
    
    const headers = (filas[filaHeader] || []).map(h => String(h).toLowerCase().trim());
    const idxCodigo = headers.findIndex(h => h === 'código' || h === 'codigo');
    const idxDesc = headers.findIndex(h => h.includes('descrip'));
    const idxL1 = headers.findIndex(h => h.includes('lista 1') || h === 'lista1');
    const idxL2 = headers.findIndex(h => h.includes('lista 2') || h === 'lista2');
    const idxL3 = headers.findIndex(h => h.includes('lista 3') || h === 'lista3');
    const idxL4 = headers.findIndex(h => h.includes('lista 4') || h === 'lista4');
    
    // Detectar filas de basura/título/encabezado repetido
    const esTextoBasura = (txt) => {
      const t = txt.toLowerCase();
      return t.includes('distribuidora') || t.includes('consulta de cambios') ||
             t.includes('filtrado por') || t === 'código' || t === 'codigo' ||
             t.includes('descrip') || t.includes('artículos cuya') || t.includes('articulos cuya');
    };
    
    const parsearPrecio = (val) => {
      if (typeof val === 'number') return val;
      return parseFloat(String(val).replace(/[$\s]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
    };
    
    const productos = {};
    for (let i = filaHeader + 1; i < filas.length; i++) {
      const fila = filas[i] || [];
      const codigo = String(fila[idxCodigo] || '').trim();
      const descripcion = String(fila[idxDesc] || '').trim();
      
      // Saltar basura y encabezados repetidos
      if (esTextoBasura(codigo) || esTextoBasura(descripcion)) continue;
      // Un producto necesita código Y descripción
      if (!codigo || !descripcion) continue;
      
      productos[codigo] = {
        codigo, nombre: descripcion,
        precios: {
          1: parsearPrecio(fila[idxL1]),
          2: parsearPrecio(fila[idxL2]),
          3: parsearPrecio(fila[idxL3]),
          4: parsearPrecio(fila[idxL4]),
          5: 0,
        }
      };
    }
    return productos;
  };

  const parsearLista5 = async (archivo) => {
    const buffer = await archivo.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const filas = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    
    // Buscar la fila de encabezados (la que tiene "Código", "Descripción" y "Precio")
    let filaHeader = -1;
    for (let i = 0; i < Math.min(filas.length, 25); i++) {
      const fila = (filas[i] || []).map(c => String(c).toLowerCase().trim());
      const tieneCodigo = fila.some(c => c === 'código' || c === 'codigo');
      const tieneDesc = fila.some(c => c.includes('descrip'));
      const tienePrecio = fila.some(c => c === 'precio');
      if (tieneCodigo && tieneDesc && tienePrecio) {
        filaHeader = i;
        break;
      }
    }
    if (filaHeader === -1) throw new Error('Lista 5: no se encontró la fila de encabezados (Código / Descripción / Precio)');
    
    const headers = (filas[filaHeader] || []).map(h => String(h).toLowerCase().trim());
    const idxCodigo = headers.findIndex(h => h === 'código' || h === 'codigo');
    const idxDesc = headers.findIndex(h => h.includes('descrip'));
    const idxPrecio = headers.findIndex(h => h === 'precio');
    
    // Palabras que indican que una fila es basura/título (no es marca ni producto)
    const esTextoBasura = (txt) => {
      const t = txt.toLowerCase();
      return t.includes('distribuidora') || t.includes('lista de precio') || 
             t.includes('los precios') || t === 'código' || t === 'codigo' ||
             t.includes('descrip') || t === 'precio';
    };
    
    const productos = {};
    let marcaActual = '';
    
    for (let i = filaHeader + 1; i < filas.length; i++) {
      const fila = filas[i] || [];
      const codigo = String(fila[idxCodigo] || '').trim();
      const descripcion = String(fila[idxDesc] || '').trim();
      const precioRaw = fila[idxPrecio];
      const tienePrecio = precioRaw !== '' && precioRaw !== null && precioRaw !== undefined;

      // Saltar filas de encabezado repetidas o títulos que reaparecen al scrollear
      if (esTextoBasura(codigo) || esTextoBasura(descripcion)) continue;
      
      // Fila vacía: ignorar
      if (!codigo && !descripcion) continue;
      
      // Fila de MARCA: texto en columna Código, sin descripción y sin precio
      // Ej: "ALF BARRIGON" en columna A, resto vacío
      if (codigo && !descripcion && !tienePrecio) {
        marcaActual = codigo;
        continue;
      }
      // Separador alternativo: texto en descripción, sin código ni precio
      if (!codigo && descripcion && !tienePrecio) {
        marcaActual = descripcion;
        continue;
      }
      
      // Fila de producto: necesita código Y descripción
      if (!codigo || !descripcion) continue;
      
      const parsearPrecio = (val) => {
        if (typeof val === 'number') return val;
        return parseFloat(String(val).replace(/[$\s]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
      };
      
      productos[codigo] = {
        codigo, nombre: descripcion,
        marca: marcaActual,
        categoria: marcaActual || 'Sin categoría',
        precioLista5: parsearPrecio(precioRaw),
      };
    }
    return productos;
  };

  const procesarArchivosListas = async () => {
    if (!archivosListas.listas1a4 && !archivosListas.lista5) {
      setMensajeCarga('⚠️ Subí al menos un archivo de listas');
      return;
    }
    
    setProcesandoListas(true);
    setMensajeCarga('Procesando archivos...');
    
    try {
      let prods1a4 = {};
      let prods5 = {};
      
      if (archivosListas.listas1a4) prods1a4 = await parsearListas1a4(archivosListas.listas1a4);
      if (archivosListas.lista5) prods5 = await parsearLista5(archivosListas.lista5);
      
      const todosLosCodigos = new Set([...Object.keys(prods1a4), ...Object.keys(prods5)]);
      const productosUnificados = [];
      let id = 1;
      
      todosLosCodigos.forEach(codigo => {
        const p1 = prods1a4[codigo];
        const p5 = prods5[codigo];
        // La Lista 5 manda para nombre y marca (es la que tiene los productos organizados por marca).
        // Si por algún motivo un código solo está en Listas 1-4, se usa ese nombre como respaldo.
        const nombre = p5?.nombre || p1?.nombre || '';
        const marca = p5?.marca || '';
        const categoria = detectarCategoriaEspecial(nombre, marca);
        
        productosUnificados.push({
          id: id++,
          codigo, nombre, marca, categoria,
          imagen: obtenerUrlImagen(codigo, nombre),
          porBulto: false,
          unidadesPorBulto: 1,
          precios: {
            1: p1?.precios[1] || 0,
            2: p1?.precios[2] || 0,
            3: p1?.precios[3] || 0,
            4: p1?.precios[4] || 0,
            5: p5?.precioLista5 || 0,
          }
        });
      });
      
      productosUnificados.sort((a, b) => {
        // Primero por marca (alfabético), después por nombre (alfabético) dentro de cada marca
        const marcaA = a.marca || 'ZZZ'; // los sin marca van al final
        const marcaB = b.marca || 'ZZZ';
        if (marcaA !== marcaB) return marcaA.localeCompare(marcaB);
        return a.nombre.localeCompare(b.nombre);
      });
      
      setProductos(productosUnificados);
      setMensajeCarga(`✅ ${productosUnificados.length} productos cargados`);
      setArchivosListas({ listas1a4: null, lista5: null });
      
      setTimeout(() => {
        setMostrarCarga(false);
        setMensajeCarga('');
      }, 2500);
    } catch (error) {
      setMensajeCarga(`❌ Error: ${error.message}`);
    } finally {
      setProcesandoListas(false);
    }
  };

  const parsearCSVClientes = (texto) => {
    const lineas = texto.split(/\r?\n/).filter(l => l.trim());
    if (lineas.length < 2) return [];
    const separador = lineas[0].includes(';') ? ';' : ',';
    const headers = lineas[0].split(separador).map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const clientes = [];
    for (let i = 1; i < lineas.length; i++) {
      const valores = lineas[i].split(separador).map(v => v.trim().replace(/"/g, ''));
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = valores[idx] || ''; });
      const numero = obj.numero || obj.número || obj.codigo || obj.código || '';
      const clave = obj.clave || obj.password || obj.contraseña || '1234';
      const nombre = obj.nombre || obj.razon_social || obj.razón_social || '';
      const lista = parseInt(obj.lista || '4') || 4;
      const ciudad = obj.ciudad || obj.localidad || '';
      if (numero) clientes.push({ numero, clave, nombre, lista, ciudad });
    }
    return clientes;
  };

  const manejarCargaArchivoClientes = (evento) => {
    const archivo = evento.target.files[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = (e) => {
      try {
        const nuevosClientes = parsearCSVClientes(e.target.result);
        if (nuevosClientes.length === 0) { setMensajeCarga('⚠️ No se encontraron clientes'); return; }
        setClientes(nuevosClientes);
        setMensajeCarga(`✅ ${nuevosClientes.length} clientes cargados`);
        setTimeout(() => { setMostrarCarga(false); setMensajeCarga(''); }, 2000);
      } catch (error) {
        setMensajeCarga('❌ Error al leer el archivo');
      }
    };
    lector.readAsText(archivo, 'UTF-8');
  };

  const descargarPlantillaClientes = () => {
    const plantilla = 'numero,clave,nombre,lista,ciudad\n1001,1234,Supermercado Lin,1,Bahía Blanca\n2001,1234,Kiosco El Sol,2,Punta Alta\n3001,1234,Hipermercado Norte,3,Médanos\n5001,1234,Juan Pérez,5,Tornquist';
    const blob = new Blob([plantilla], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'plantilla_clientes.csv';
    link.click();
  };

  const claveCarrito = (productoId, unidad) => `${productoId}_${unidad}`;

  const agregarAlCarrito = (producto, unidad = 'unidad') => {
    const clave = claveCarrito(producto.id, unidad);
    setCarrito(prev => ({
      ...prev,
      [clave]: { producto, unidad, cantidad: (prev[clave]?.cantidad || 0) + 1 }
    }));
  };

  const establecerCantidad = (producto, unidad, cantidad) => {
    const cantNum = parseInt(cantidad) || 0;
    // En modo levantar pedido: la cantidad va al pedido del cliente, no al carrito.
    if (levantarPara) {
      fijarCantidadRev(producto.codigo, cantNum);
      return;
    }
    const clave = claveCarrito(producto.id, unidad);
    setCarrito(prev => {
      const nuevoCarrito = { ...prev };
      if (cantNum <= 0) delete nuevoCarrito[clave];
      else nuevoCarrito[clave] = { producto, unidad, cantidad: cantNum };
      return nuevoCarrito;
    });
  };

  const quitarDelCarrito = (clave) => {
    setCarrito(prev => {
      const nuevoCarrito = { ...prev };
      if (nuevoCarrito[clave].cantidad > 1) nuevoCarrito[clave].cantidad -= 1;
      else delete nuevoCarrito[clave];
      return nuevoCarrito;
    });
  };

  const eliminarDelCarrito = (clave) => {
    setCarrito(prev => { const nc = { ...prev }; delete nc[clave]; return nc; });
  };

  const subtotalCarrito = useMemo(() => {
    return Object.values(carrito).reduce((total, item) => {
      const precio = item.unidad === 'bulto' ? obtenerPrecioBulto(item.producto) : obtenerPrecioUnitario(item.producto);
      return total + (precio * item.cantidad);
    }, 0);
  }, [carrito, listaActual]);

  const descuento = tieneDescuento ? subtotalCarrito * 0.05 : 0;
  const totalCarrito = subtotalCarrito - descuento;
  const cantidadItemsCarrito = useMemo(() => Object.values(carrito).reduce((t, i) => t + i.cantidad, 0), [carrito]);
  if (!usuario) return <PantallaLogin onLogin={setUsuario} />;

  // Después del login: pantalla de carga con el camioncito hasta que
  // los productos lleguen del backend (primera sincronización).
  if (!yaSincronizo) {
    // Logos que desfilan en la carga: los de las marcas ya cargadas, o una
    // selección fija si todavía no hay productos.
    const marcasParaLogos = productos.length > 0
      ? [...new Set(productos.map(p => p.marca).filter(Boolean))].slice(0, 30)
      : ['ARCOR GOLOSINAS', 'ARCOR ALMACEN', 'GRANIX', 'GUAYMALLEN', 'DON SATUR', 'CROPPERS GONATURAL',
         'MOLTO', 'ALF GULA', 'VAUQUITA', 'MAFALDA', 'DON EMILIO', 'GAONA', 'RIQUITOS', 'DOS HERMANOS',
         'FELIPE FORT', 'NIKITOS', 'TRIO', 'ZUPAY', 'DULCOR SA', 'MANOLITO', 'CARIMEL', 'DONOSTI'];
    const logosMarcas = marcasParaLogos.map(obtenerUrlLogoMarca).filter(Boolean);
    return <PantallaCarga progreso={progresoCarga} logoUrl={LOGO_URL} logosMarcas={logosMarcas} />;
  }

  // Pantalla de carga breve al entrar a levantar pedido de un cliente.
  if (cargandoLevantar && levantarPara) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: VERDE_REV.fondo }}>
        <div className="w-14 h-14 rounded-full border-4 border-gray-200 animate-spin mb-4" style={{ borderTopColor: VERDE_REV.principal }} />
        <p className="font-bold text-lg" style={{ color: VERDE_REV.principal }}>Preparando el pedido…</p>
        <p className="text-sm text-gray-500 mt-1 uppercase font-black">{levantarPara.nombre}</p>
      </div>
    );
  }

  // Formatea 'YYYY-MM-DD' a 'DD/MM/AAAA' para mostrar y mandar
  const formatearFecha = (iso) => {
    if (!iso) return '';
    const [a, m, d] = iso.split('-');
    return `${d}/${m}/${a}`;
  };

  const enviarPedido = async () => {
    if (Object.keys(carrito).length === 0) return;
    if (!usuario.token) {
      setPedidoError('Tu sesión expiró. Volvé a iniciar sesión para enviar el pedido.');
      return;
    }

    // Si el cliente puede elegir entrega, es obligatorio que haya elegido una.
    if (puedeElegirEnvio && !modalidadEntrega) {
      setPedidoError('Elegí si retirás en el local o querés envío a domicilio.');
      return;
    }

    // Determinar la modalidad de entrega real
    const entrega = puedeElegirEnvio ? modalidadEntrega : 'retiro';

    // Si es retiro, el día es obligatorio
    if (entrega === 'retiro' && !diaRetiro) {
      setPedidoError('Elegí el día de retiro.');
      return;
    }

    // Si es envío, tiene que haber una dirección elegida
    let dirEnvioTexto = '';
    if (entrega === 'envio') {
      const dir = direccionesEnvio.find(d => d.id === direccionElegida);
      if (!dir) {
        setPedidoError('Elegí una dirección de envío (o cargá una en "Mis direcciones").');
        return;
      }
      dirEnvioTexto = `${dir.etiqueta ? dir.etiqueta + ' - ' : ''}${dir.direccion}, ${dir.ciudad}`;
    }

    // Armamos los items en el formato que espera el backend: { codigoArticulo, cantidad }
    // (el precio lo pone Flexxus, no lo mandamos por seguridad)
    const items = Object.values(carrito).map(item => ({
      codigoArticulo: item.producto.codigo,
      cantidad: item.cantidad
    }));

    setEnviandoPedido(true);
    setPedidoError('');
    try {
      const r = await fetch(`${BACKEND_URL}/api/pedido`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: usuario.token,
          items,
          entrega,
          diaRetiro: entrega === 'retiro' ? formatearFecha(diaRetiro) : '',
          direccionEnvio: dirEnvioTexto,
          observaciones: observacionesPedido
        })
      });
      const data = await r.json();
      if (data.ok) {
        setPedidoOk({ numero: data.numeroPedido, total: data.total, items: data.totalItems });
        setCarrito({});   // vaciar el carrito al confirmar
        setDiaRetiro(''); setObservacionesPedido('');
        try { if (claveCarritoGuardado) window.localStorage.removeItem(claveCarritoGuardado); } catch (e) {}
      } else if (data.motivo === 'sesion_vencida') {
        setPedidoError('Tu sesión expiró. Volvé a iniciar sesión para enviar el pedido.');
      } else {
        setPedidoError(data.motivo || 'No se pudo enviar el pedido.');
      }
    } catch (e) {
      setPedidoError('No se pudo conectar. Revisá tu internet e intentá de nuevo.');
    } finally {
      setEnviandoPedido(false);
    }
  };

  const cerrarSesion = () => {
    setUsuario(null);
    setCarrito({});
    setBusqueda('');
    setCategoriaActiva('Todas');
  };

  // Abre el histórico de pedidos y los trae del backend
  const abrirMisPedidos = async () => {
    setMostrarMisPedidos(true);
    setPedidoExpandido(null);
    if (!usuario.token) return;
    setCargandoPedidos(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/mis-pedidos`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: usuario.token })
      });
      const data = await r.json();
      if (data.ok) setMisPedidos(data.pedidos || []);
    } catch (e) { /* si falla, queda la lista vacía */ }
    finally { setCargandoPedidos(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="text-white shadow-lg sticky top-0 z-40 relative" style={{ background: `linear-gradient(135deg, ${COLORS.azul} 0%, ${COLORS.azulOscuro} 100%)` }}>
        <div className="max-w-7xl mx-auto px-4 py-3 relative">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="bg-white rounded-lg p-1.5 flex items-center justify-center">
                <LogoSanRas size="normal" />
              </div>
              <div>
                {levantarPara ? (
                  <>
                    <h1 className="text-lg sm:text-2xl font-black leading-tight tracking-tight uppercase" style={{ fontFamily: 'Impact, "Arial Black", sans-serif', letterSpacing: '-0.02em' }}>
                      {levantarPara.nombre}
                    </h1>
                    <p className="text-xs text-blue-100">Pedido de tu cliente · {levantarPara.localidad || ''}</p>
                  </>
                ) : (
                  <>
                    <h1 className="text-lg sm:text-xl font-black leading-tight tracking-tight" style={{ fontFamily: 'Impact, "Arial Black", sans-serif', letterSpacing: '-0.02em' }}>
                      DISTRIBUIDORA SAN-RAS SA
                    </h1>
                    <p className="text-xs text-blue-100">
                      {esPreview ? 'Modo previsualización · sin precios' : `${usuario.nombre} · ${NOMBRES_LISTAS[listaActual]}`}
                    </p>
                  </>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {esPreview ? (
                <button onClick={() => setUsuario(null)} className="bg-white/20 hover:bg-white/30 px-3 py-2 rounded-lg transition-colors text-sm font-bold">
                  Ingresar
                </button>
              ) : levantarPara ? (
                // En modo levantar pedido: alternar vista fotos/lista + salir
                <div className="flex items-center gap-1">
                  <div className="flex bg-white/15 rounded-lg p-0.5">
                    <button onClick={() => setModoLevantarVista('fotos')}
                      className="px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors"
                      style={modoLevantarVista === 'fotos' ? { backgroundColor: 'white', color: COLORS.azulTexto } : { color: 'white' }}>
                      Fotos
                    </button>
                    <button onClick={() => setModoLevantarVista('rapido')}
                      className="px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors"
                      style={modoLevantarVista === 'rapido' ? { backgroundColor: 'white', color: COLORS.azulTexto } : { color: 'white' }}>
                      Lista
                    </button>
                  </div>
                  <button onClick={terminarLevantarPedido} className="bg-white/25 hover:bg-white/40 px-3 py-2 rounded-lg transition-colors text-sm font-bold flex items-center gap-1">
                    <X className="w-4 h-4" /> Salir
                  </button>
                </div>
              ) : (
              <>
              {/* Toggle Fotos/Lista para el revendedor en su propio catálogo */}
              {esRevendedor && (
                <div className="flex bg-white/15 rounded-lg p-0.5 mr-1">
                  <button onClick={() => setModoCatalogoRev('fotos')}
                    className="px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors"
                    style={modoCatalogoRev === 'fotos' ? { backgroundColor: 'white', color: COLORS.azulTexto } : { color: 'white' }}>
                    Fotos
                  </button>
                  <button onClick={() => setModoCatalogoRev('rapido')}
                    className="px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors"
                    style={modoCatalogoRev === 'rapido' ? { backgroundColor: 'white', color: COLORS.azulTexto } : { color: 'white' }}>
                    Lista
                  </button>
                </div>
              )}
              {/* Carrito: queda afuera del menú, siempre visible */}
              <button onClick={() => setMostrarCarrito(true)} className="relative bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors">
                <ShoppingCart className="w-5 h-5" />
                {cantidadItemsCarrito > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{cantidadItemsCarrito}</span>
                )}
              </button>
              {/* Menú (tres líneas) */}
              <button onClick={() => setMostrarMenu(true)} title="Menú" className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors">
                <Menu className="w-5 h-5" />
              </button>
              </>
              )}
            </div>
          </div>

          {!mostrarMenuRapido && (
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, marca o código..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
          )}

          {/* Barra de marcas + categorías con flechas de desplazamiento */}
          {!mostrarMenuRapido && (
          <div className="flex items-center gap-1">
            {/* Botón Todas / Marcas con desplegable */}
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setMostrarMenuMarcas(!mostrarMenuMarcas)}
                className={`px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors flex items-center gap-1 ${
                  marcasSeleccionadas.length > 0 ? 'bg-white' : (categoriaActiva === 'Todas' ? 'bg-white' : 'bg-white/20 text-white hover:bg-white/30')
                }`}
                style={(marcasSeleccionadas.length > 0 || categoriaActiva === 'Todas') ? { color: COLORS.azulTexto } : {}}
              >
                {marcasSeleccionadas.length === 0 
                  ? 'Marcas' 
                  : `${marcasSeleccionadas.length} marca${marcasSeleccionadas.length > 1 ? 's' : ''}`}
                <ChevronDown className={`w-4 h-4 transition-transform ${mostrarMenuMarcas ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Separador */}
            <div className="w-px h-6 bg-white/30 flex-shrink-0 mx-1"></div>

            {/* Flecha izquierda */}
            <button
              onClick={() => {
                const cont = document.getElementById('barra-categorias');
                if (cont) cont.scrollBy({ left: -200, behavior: 'smooth' });
              }}
              className="flex-shrink-0 text-white/70 hover:text-white p-1"
              aria-label="Desplazar a la izquierda"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Categorías (scroll sin barra visible) */}
            <div
              id="barra-categorias"
              className="flex gap-2 overflow-x-auto flex-1"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              <style>{`#barra-categorias::-webkit-scrollbar { display: none; }`}</style>
              <button
                onClick={() => { setCategoriaActiva('Todas'); setMostrarMenuMarcas(false); }}
                className={`px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                  categoriaActiva === 'Todas' ? 'bg-white' : 'bg-white/20 text-white hover:bg-white/30'
                }`}
                style={categoriaActiva === 'Todas' ? { color: COLORS.azulTexto } : {}}
              >
                Todas
              </button>
              {categorias.filter(c => c !== 'Todas').map(cat => (
                <button
                  key={cat}
                  onClick={() => { setCategoriaActiva(cat); setMostrarMenuMarcas(false); }}
                  className={`px-4 py-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${
                    categoriaActiva === cat ? 'bg-white' : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                  style={categoriaActiva === cat ? { color: COLORS.azulTexto } : {}}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Flecha derecha */}
            <button
              onClick={() => {
                const cont = document.getElementById('barra-categorias');
                if (cont) cont.scrollBy({ left: 200, behavior: 'smooth' });
              }}
              className="flex-shrink-0 text-white/70 hover:text-white p-1"
              aria-label="Desplazar a la derecha"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          )}

          {/* Menú desplegable de marcas (tapa parte del catálogo) */}
          {mostrarMenuMarcas && (
            <>
              {/* Fondo para cerrar al tocar afuera */}
              <div className="fixed inset-0 z-30" onClick={() => setMostrarMenuMarcas(false)}></div>
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-b-xl shadow-2xl z-40 max-h-[70vh] flex flex-col mx-4">
                {/* Buscador de marcas */}
                <div className="p-3 border-b">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar marca..."
                      value={busquedaMarca}
                      onChange={(e) => setBusquedaMarca(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm text-gray-800 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  {marcasSeleccionadas.length > 0 && (
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">{marcasSeleccionadas.length} marca(s) seleccionada(s)</span>
                      <button
                        onClick={() => setMarcasSeleccionadas([])}
                        className="text-xs font-bold hover:underline"
                        style={{ color: COLORS.azulTexto }}
                      >
                        Limpiar selección
                      </button>
                    </div>
                  )}
                </div>

                {/* Lista de marcas agrupadas por letra */}
                <div className="overflow-y-auto flex-1 p-2">
                  {Object.keys(marcasPorLetra).length === 0 ? (
                    <div className="text-center text-gray-400 text-sm py-8">
                      No hay marcas cargadas todavía
                    </div>
                  ) : (
                    Object.keys(marcasPorLetra).sort().map(letra => {
                      const marcasDeLetra = marcasPorLetra[letra].filter(m => 
                        m.toLowerCase().includes(busquedaMarca.toLowerCase())
                      );
                      if (marcasDeLetra.length === 0) return null;
                      return (
                        <div key={letra} className="mb-2">
                          <div className="px-2 py-1 text-xs font-black text-white rounded sticky top-0" style={{ backgroundColor: COLORS.azul }}>
                            {letra}
                          </div>
                          {marcasDeLetra.map(marca => (
                            <label
                              key={marca}
                              className="flex items-center gap-2 px-2 py-2 hover:bg-gray-50 rounded cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={marcasSeleccionadas.includes(marca)}
                                onChange={() => toggleMarca(marca)}
                                className="w-4 h-4 rounded"
                                style={{ accentColor: COLORS.azul }}
                              />
                              <LogoMarca marca={marca} tamano="chico" fallbackTexto={false} />
                              <span className="text-sm text-gray-700">{marca}</span>
                            </label>
                          ))}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Botón aplicar/cerrar */}
                <div className="p-3 border-t">
                  <button
                    onClick={() => setMostrarMenuMarcas(false)}
                    className="w-full py-2 rounded-lg font-bold text-white text-sm"
                    style={{ backgroundColor: COLORS.azul }}
                  >
                    {(() => {
                      const sel = marcasSeleccionadas.length;
                      if (sel > 0) return `Ver ${sel} marca${sel !== 1 ? 's' : ''} seleccionada${sel !== 1 ? 's' : ''}`;
                      const totalMarcas = Object.values(marcasPorLetra).reduce((s, arr) => s + arr.length, 0);
                      return `Ver todas (${totalMarcas} marcas)`;
                    })()}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {cargandoBackend && (
        <div className="bg-blue-50 border-b border-blue-200 px-4 py-2 text-sm text-blue-800 text-center">
          Actualizando productos y precios...
        </div>
      )}
      {errorBackend && (
        <div className="bg-orange-50 border-b border-orange-200 px-4 py-2 text-sm text-orange-800 text-center">
          <AlertCircle className="w-4 h-4 inline mr-1" />
          {errorBackend}
        </div>
      )}

      {listaActual === 2 && (
        <div className="bg-green-50 border-b border-green-200 px-4 py-2 text-sm text-green-800 text-center">
          ✨ Tenés <strong>5% de descuento</strong> retirando la mercadería en la distribuidora
        </div>
      )}

      {mostrarMenuRapido ? (
        <MenuRapidoPedido
          productos={productos}
          items={(() => {
            if (levantarPara) return itemsPedidoRev;
            // Catálogo propio del revendedor: mapa { codigo: cantidad } desde el carrito (unidad).
            const mapa = {};
            for (const [clave, item] of Object.entries(carrito)) {
              if (item && item.unidad === 'unidad' && item.producto) mapa[item.producto.codigo] = item.cantidad;
            }
            return mapa;
          })()}
          precioUnit={obtenerPrecioUnitario}
          onFijar={(cod, cant) => { establecerCantidad(productos.find(p => p.codigo === cod) || { codigo: cod }, 'unidad', cant); }}
          nombreCliente={levantarPara ? levantarPara.nombre : (usuario ? usuario.nombre : '')}
          paraMi={!levantarPara}
        />
      ) : (
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-4 text-sm text-gray-600 flex items-center gap-2 flex-wrap">
          <span>{productosFiltrados.length} {productosFiltrados.length === 1 ? 'producto' : 'productos'}</span>
          {marcasSeleccionadas.map(m => (
            <span key={m} className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-bold">
              {m}
              <button onClick={() => toggleMarca(m)} className="hover:text-blue-600">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {categoriaActiva !== 'Todas' && (
            <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs font-bold">
              {categoriaActiva}
              <button onClick={() => setCategoriaActiva('Todas')} className="hover:text-blue-600">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>

        {productosFiltrados.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No se encontraron productos</p>
          </div>
        ) : (
          <div className="space-y-6">
            {(() => {
              // Agrupar productos por marca, manteniendo el orden alfabético que ya traen
              const grupos = [];
              const indice = {};
              for (const p of productosFiltrados) {
                const clave = p.marca || 'Otros';
                if (indice[clave] === undefined) { indice[clave] = grupos.length; grupos.push({ marca: clave, items: [] }); }
                grupos[indice[clave]].items.push(p);
              }

              return grupos.map(grupo => (
                <div key={grupo.marca}>
                  {/* Banda separadora de marca (logo si hay, o nombre en grande) */}
                  <div className="flex items-center gap-3 mb-3 pb-2 border-b-2" style={{ borderColor: COLORS.azul }}>
                    <BandaMarca marca={grupo.marca} />
                    <span className="text-xs text-gray-400 ml-auto">{grupo.items.length} {grupo.items.length === 1 ? 'producto' : 'productos'}</span>
                  </div>

                  {/* Grilla de la marca */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {grupo.items.map(producto => {
                      const precioUnit = obtenerPrecioUnitario(producto);
                      // En modo levantar pedido la cantidad sale del pedido del cliente.
                      const cantUnidad = levantarPara
                        ? (itemsPedidoRev[producto.codigo] || 0)
                        : (carrito[claveCarrito(producto.id, 'unidad')]?.cantidad || 0);

                      return (
                        <div key={producto.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
                          <div className="aspect-square overflow-hidden bg-gray-100 relative">
                            <img
                              src={producto.imagen}
                              alt={producto.nombre}
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = `https://via.placeholder.com/400/1e2a6e/ffffff?text=${encodeURIComponent(producto.nombre.substring(0, 30))}`;
                              }}
                            />
                          </div>
                          <div className="p-3 flex-1 flex flex-col">
                            <div className="h-11 flex items-center mb-1">
                              <LogoMarca marca={producto.marca || producto.categoria} descripcion={producto.nombre} tamano="tarjeta" />
                            </div>
                            <h3 className="font-semibold text-gray-800 mt-1 mb-1 line-clamp-2 text-sm flex-1">{producto.nombre}</h3>
                            <div className="text-xs text-gray-400 mb-2">Cód: {producto.codigo}</div>

                            {producto.sinStock && (
                              <div className="text-xs font-semibold text-red-600 mb-1">Sin stock</div>
                            )}

                            {producto.sinPrecio ? (
                              <div className="text-xs mb-2 leading-snug p-2 rounded-lg bg-blue-50 border border-blue-100" style={{ color: COLORS.azulTexto }}>
                                Date de alta como cliente en San-Ras para acceder a la lista de precios
                              </div>
                            ) : (
                              <>
                                <div className="precio-marca text-lg font-black mb-1" style={{ color: COLORS.azulTexto }}>
                                  {formatearPrecio(precioUnit)}
                                  {producto.soloBulto && (
                                    <span className="text-xs text-gray-500 font-normal"> / bulto</span>
                                  )}
                                </div>

                                {producto.empaque && (() => {
                                  const emp = empaqueParaMostrar(producto);
                                  return (
                                  <div className="text-xs mb-2 leading-snug">
                                    {emp.avisoFaltaDato ? (
                                      <span className="text-orange-600 font-semibold">⚠ Revisar</span>
                                    ) : (
                                      <>
                                        {producto.soloBulto ? (
                                          <>
                                            <div className="font-semibold" style={{ color: COLORS.azulTexto }}>
                                              {emp.mensajePrincipal}
                                            </div>
                                            {emp.mensajeReferencia && (
                                              <div className="text-gray-500">{emp.mensajeReferencia}</div>
                                            )}
                                          </>
                                        ) : (
                                          emp.mensajeReferencia && (
                                            <div className="text-gray-500">{emp.mensajeReferencia}</div>
                                          )
                                        )}
                                      </>
                                    )}
                                  </div>
                                  );
                                })()}

                                <ControlCantidad
                                  producto={producto}
                                  modoActual="unidad"
                                  cantidadActual={cantUnidad}
                                  onEstablecerCantidad={establecerCantidad}
                                />
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {/* Celda de relleno con el logo grande de la marca.
                        hueco = columnas libres en la última fila (grilla de 5). */}
                    <LogoRelleno marca={grupo.marca} huecoDesktop={(() => {
                      const resto = grupo.items.length % 5;
                      return resto === 0 ? 5 : 5 - resto;
                    })()} />
                  </div>
                </div>
              ));
            })()}
          </div>
        )}
      </main>
      )}

      {/* Confirmación de pedido cargado en Flexxus */}
      {pedidoOk && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center">
            <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: '#dcfce7' }}>
              <Check className="w-9 h-9" style={{ color: '#16a34a' }} />
            </div>
            <h3 className="text-xl font-black mb-1" style={{ color: COLORS.azulTexto }}>¡Pedido enviado!</h3>
            <p className="text-gray-600 text-sm mb-4">
              Tu pedido entró correctamente. Lo vamos a revisar y preparar.
            </p>
            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">N° de pedido</span><strong>{pedidoOk.numero}</strong></div>
              <div className="flex justify-between"><span className="text-gray-500">Artículos</span><strong>{pedidoOk.items}</strong></div>
              {pedidoOk.total != null && (
                <div className="flex justify-between"><span className="text-gray-500">Total</span><strong>{formatearPrecio(pedidoOk.total)}</strong></div>
              )}
            </div>
            <button onClick={() => { setPedidoOk(null); setMostrarCarrito(false); }}
              className="w-full py-3 rounded-lg font-bold text-white" style={{ backgroundColor: COLORS.azul }}>
              Listo
            </button>
          </div>
        </div>
      )}

      {/* Mis pedidos (histórico) */}
      {/* MENÚ lateral (hamburguesa) */}
      {mostrarMenu && usuario && !esPreview && (
        <div className="fixed inset-0 z-50" onClick={() => setMostrarMenu(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute left-0 top-0 bottom-0 w-72 max-w-[82%] bg-white shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b" style={{ backgroundColor: COLORS.azul, color: 'white' }}>
              <div className="flex items-center justify-between">
                <span className="font-black" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>MENÚ</span>
                <button onClick={() => setMostrarMenu(false)}><X className="w-6 h-6" /></button>
              </div>
              <div className="text-xs mt-1 opacity-80">{usuario.nombre} · {NOMBRES_LISTAS[listaActual] || ''}</div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              <button onClick={() => { setMostrarMenu(false); abrirMisPedidos(); }}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-left">
                <Package className="w-5 h-5" style={{ color: COLORS.azulTexto }} /> <span className="font-semibold text-gray-800">Mis pedidos</span>
              </button>
              {puedeElegirEnvio && (
                <button onClick={() => { setMostrarMenu(false); setMostrarDirecciones(true); }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-left">
                  <Home className="w-5 h-5" style={{ color: COLORS.azulTexto }} /> <span className="font-semibold text-gray-800">Mis direcciones</span>
                </button>
              )}
              {usuario.lista === 5 && (
                <button onClick={() => { setMostrarMenu(false); setMostrarRevendedor(true); }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-left"
                  style={{ backgroundColor: '#ecfdf5' }}>
                  <Users className="w-5 h-5" style={{ color: VERDE_REV.principal }} /> <span className="font-bold" style={{ color: VERDE_REV.principal }}>Módulo Revendedor</span>
                </button>
              )}
              <button onClick={() => { setMostrarMenu(false); setMostrarAjustes(true); }}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 text-left">
                <Settings className="w-5 h-5" style={{ color: COLORS.azulTexto }} /> <span className="font-semibold text-gray-800">Ajustes</span>
              </button>
            </div>
            <div className="p-2 border-t">
              <button onClick={() => { setMostrarMenu(false); cerrarSesion(); }}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-50 text-left">
                <LogOut className="w-5 h-5 text-red-600" /> <span className="font-semibold text-red-600">Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AJUSTES (cambiar contraseña) */}
      {mostrarAjustes && usuario && (
        <Ajustes usuario={usuario} onCerrar={() => setMostrarAjustes(false)} />
      )}

      {mostrarRevendedor && usuario && usuario.lista === 5 && (
        <ModuloRevendedor usuario={usuario} productos={productos} pestanaInicial={pestanaRevInicial} onLevantar={entrarLevantarPedido} onCerrar={() => { setMostrarRevendedor(false); setPestanaRevInicial('menu'); }} />
      )}

      {mostrarDirecciones && usuario && puedeElegirEnvio && (
        <MisDirecciones usuario={usuario} onCerrar={() => setMostrarDirecciones(false)} />
      )}

      {mostrarMisPedidos && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b" style={{ backgroundColor: COLORS.azul, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
              <h2 className="text-xl font-black flex items-center gap-2" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>
                <Package className="w-5 h-5" />MIS PEDIDOS
              </h2>
              <button onClick={() => setMostrarMisPedidos(false)}><X className="w-6 h-6" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {cargandoPedidos ? (
                <div className="text-center py-12 text-gray-500">Cargando tus pedidos…</div>
              ) : misPedidos.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Todavía no hiciste pedidos</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {misPedidos.map(p => {
                    const abierto = pedidoExpandido === p.numero;
                    // fecha 'YYYY-MM-DD HH:MM:SS' -> 'DD/MM/AAAA'
                    const fechaCorta = p.fecha ? p.fecha.split(' ')[0].split('-').reverse().join('/') : '';
                    return (
                      <div key={p.numero} className="border rounded-lg overflow-hidden">
                        <button
                          onClick={() => setPedidoExpandido(abierto ? null : p.numero)}
                          className="w-full flex items-center justify-between p-3 hover:bg-gray-50 text-left"
                        >
                          <div>
                            <div className="font-bold text-sm" style={{ color: COLORS.azulTexto }}>Pedido N° {p.numero}</div>
                            <div className="text-xs text-gray-500">{fechaCorta} · {p.totalItems} {p.totalItems === 1 ? 'artículo' : 'artículos'}
                              {p.entrega === 'retiro' && p.diaRetiro ? ` · Retira ${p.diaRetiro}` : (p.entrega === 'envio' ? ' · Envío' : '')}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm" style={{ color: COLORS.azulTexto }}>{formatearPrecio(p.total)}</span>
                            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${abierto ? 'rotate-180' : ''}`} />
                          </div>
                        </button>

                        {abierto && (
                          <div className="border-t bg-gray-50 p-3 space-y-2">
                            {p.detalle.map((it, i) => (
                              <div key={i} className="flex justify-between text-xs">
                                <div className="flex-1 min-w-0 pr-2">
                                  <span className="text-gray-800">{it.descripcion || it.articulo}</span>
                                  <span className="text-gray-400"> ({it.cantidad} × {formatearPrecio(it.precio)})</span>
                                </div>
                                <span className="font-semibold whitespace-nowrap" style={{ color: COLORS.azulTexto }}>
                                  {formatearPrecio(it.precio * it.cantidad)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pantalla "Pedido guardado" al terminar (neutra, sin costos) */}
      {pedidoRevGuardado && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ backgroundColor: VERDE_REV.fondo }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center">
            <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: '#dcfce7' }}>
              <Check className="w-9 h-9" style={{ color: VERDE_REV.principal }} />
            </div>
            <h3 className="text-xl font-black mb-1" style={{ color: VERDE_REV.principal }}>¡Pedido guardado!</h3>
            <p className="text-gray-600 text-sm mb-5">
              El pedido de <strong className="uppercase">{pedidoRevGuardado.nombre}</strong> quedó guardado. Lo podés seguir editando cuando quieras.
            </p>
            <div className="space-y-2">
              <button onClick={() => finLevantarAlModulo('pedido')} className="w-full py-3 rounded-lg font-bold text-white" style={{ backgroundColor: VERDE_REV.principal }}>
                Hacer pedido de otro cliente
              </button>
              <button onClick={() => finLevantarAlModulo('estadisticas')} className="w-full py-3 rounded-lg font-bold border-2" style={{ borderColor: VERDE_REV.principal, color: VERDE_REV.principal }}>
                Ir a estadísticas
              </button>
              <button onClick={finLevantarAlCatalogo} className="w-full py-2 text-gray-500 font-semibold">
                Volver
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra flotante en modo levantar pedido: total del cliente (lo que le cobra) */}
      {levantarPara && (() => {
        let unidades = 0, venta = 0;
        for (const [codigo, cant] of Object.entries(itemsPedidoRev)) {
          const p = productos.find(x => x.codigo === codigo);
          if (!p) continue;
          unidades += cant;
          venta += obtenerPrecioUnitario(p) * cant;
        }
        return (
          <div className="fixed bottom-0 left-0 right-0 z-30 border-t shadow-2xl" style={{ backgroundColor: COLORS.azul, color: 'white' }}>
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2">
              <button onClick={() => setMostrarPedidoRev(true)} className="flex-1 text-left">
                <div className="text-xs opacity-80">Pedido de {levantarPara.nombre} · ver detalle</div>
                <div className="font-black text-lg">{unidades} u · ${Math.round(venta).toLocaleString('es-AR')}</div>
              </button>
              <button onClick={() => setMostrarPedidoRev(true)} className="bg-white/20 hover:bg-white/30 px-3 py-2 rounded-lg font-bold text-sm">
                Ver mi pedido
              </button>
              <button onClick={terminarLevantarPedido} className="bg-white/20 hover:bg-white/30 px-3 py-2 rounded-lg font-bold text-sm">
                Terminar
              </button>
            </div>
          </div>
        );
      })()}

      {/* Carrito del cliente en modo levantar pedido */}
      {levantarPara && mostrarPedidoRev && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b" style={{ backgroundColor: COLORS.azul, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
              <h2 className="text-lg font-black flex items-center gap-2" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>
                <ShoppingCart className="w-5 h-5" /> PEDIDO DE {String(levantarPara.nombre).toUpperCase()}
              </h2>
              <button onClick={() => setMostrarPedidoRev(false)}><X className="w-6 h-6" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {Object.keys(itemsPedidoRev).length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <ShoppingCart className="w-14 h-14 text-gray-300 mx-auto mb-2" />
                  Todavía no cargaste productos para este cliente.
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.entries(itemsPedidoRev).map(([codigo, cant]) => {
                    const p = productos.find(x => x.codigo === codigo);
                    if (!p) return null;
                    const pv = obtenerPrecioUnitario(p);
                    return (
                      <div key={codigo} className="flex items-center gap-2 border rounded-lg p-2">
                        <img src={p.imagen} alt={p.nombre} className="w-12 h-12 object-cover rounded" onError={(e)=>{e.target.onerror=null; e.target.src=`https://via.placeholder.com/80/1e2a6e/ffffff?text=${encodeURIComponent(p.codigo)}`;}} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-gray-800 truncate">{p.nombre}</div>
                          <div className="text-xs text-gray-400">{p.codigo} · {p.marca}</div>
                          <div className="text-xs text-gray-600">{formatearPrecio(pv)} c/u</div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={()=>fijarCantidadRev(codigo, cant-1)} className="w-7 h-7 bg-gray-100 rounded flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                          <input type="number" min="0" value={cant} onChange={e=>fijarCantidadRev(codigo, e.target.value)} onFocus={e=>e.target.select()} className="w-12 text-center border rounded py-1 text-sm" />
                          <button onClick={()=>fijarCantidadRev(codigo, cant+1)} className="w-7 h-7 text-white rounded flex items-center justify-center" style={{ backgroundColor: COLORS.azul }}><Plus className="w-3 h-3" /></button>
                        </div>
                        <div className="text-right w-20">
                          <div className="font-black text-sm" style={{ color: COLORS.azulTexto }}>{formatearPrecio(pv*cant)}</div>
                          <button onClick={()=>fijarCantidadRev(codigo, 0)} className="text-red-500"><Trash2 className="w-4 h-4 inline" /></button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {Object.keys(itemsPedidoRev).length > 0 && (() => {
              let u=0, v=0;
              for (const [codigo, cant] of Object.entries(itemsPedidoRev)) { const p=productos.find(x=>x.codigo===codigo); if(!p) continue; u+=cant; v+=obtenerPrecioUnitario(p)*cant; }
              return (
                <div className="border-t p-4">
                  <div className="flex justify-between font-black text-lg mb-2">
                    <span>Total ({u} u)</span>
                    <span style={{ color: COLORS.azulTexto }}>{formatearPrecio(v)}</span>
                  </div>
                  <button onClick={()=>setMostrarPedidoRev(false)} className="w-full py-3 rounded-lg font-bold text-white" style={{ backgroundColor: COLORS.azul }}>
                    Seguir cargando
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {mostrarCarrito && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b" style={{ backgroundColor: COLORS.azul, color: 'white', borderRadius: '0.75rem 0.75rem 0 0' }}>
              <h2 className="text-xl font-black flex items-center gap-2" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>
                <ShoppingCart className="w-5 h-5" />MI PEDIDO
              </h2>
              <button onClick={() => setMostrarCarrito(false)}><X className="w-6 h-6" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {Object.keys(carrito).length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Tu pedido está vacío</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(carrito).map(([clave, item]) => {
                    const precio = item.unidad === 'bulto' ? obtenerPrecioBulto(item.producto) : obtenerPrecioUnitario(item.producto);
                    return (
                      <div key={clave} className="flex gap-3 bg-gray-50 p-3 rounded-lg">
                        <img src={item.producto.imagen} alt={item.producto.nombre} className="w-16 h-16 object-cover rounded" 
                             onError={(e) => { e.target.onerror = null; e.target.src = `https://via.placeholder.com/100/1e2a6e/ffffff?text=${encodeURIComponent(item.producto.codigo)}`; }} />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm text-gray-800 truncate">{item.producto.nombre}</h3>
                          <p className="text-xs text-gray-500">
                            {item.unidad === 'bulto' ? `Bulto x${item.producto.unidadesPorBulto}` : 'Unidad'} · {formatearPrecio(precio)}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-2">
                              <button onClick={() => quitarDelCarrito(clave)} className="w-7 h-7 bg-white border rounded flex items-center justify-center hover:bg-gray-100">
                                <Minus className="w-3 h-3" />
                              </button>
                              <input type="number" min="0" value={item.cantidad}
                                     onChange={(e) => establecerCantidad(item.producto, item.unidad, e.target.value)}
                                     onFocus={(e) => e.target.select()}
                                     className="font-bold text-sm w-12 text-center border rounded py-0.5 focus:outline-none focus:border-blue-500" />
                              <button onClick={() => agregarAlCarrito(item.producto, item.unidad)} className="w-7 h-7 bg-white border rounded flex items-center justify-center hover:bg-gray-100">
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-sm" style={{ color: COLORS.azulTexto }}>
                                {formatearPrecio(precio * item.cantidad)}
                              </span>
                              <button onClick={() => eliminarDelCarrito(clave)} className="text-red-500 hover:text-red-700">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Configuración del pedido (dentro del scroll para que en celu se pueda deslizar) */}
                  <div className="border-t pt-3 space-y-3">
                    {/* Selector de modalidad de entrega (solo si el cliente puede elegir) */}
                    {puedeElegirEnvio && (
                      <div>
                        <p className="text-sm font-bold mb-2" style={{ color: COLORS.azulTexto }}>
                          ¿Cómo querés recibirlo? {!modalidadEntrega && <span className="text-red-500 font-normal">(elegí una opción)</span>}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => setModalidadEntrega('retiro')}
                            className={`p-3 rounded-lg border-2 text-sm font-bold transition-all ${modalidadEntrega === 'retiro' ? 'text-white' : 'bg-white'}`}
                            style={modalidadEntrega === 'retiro' 
                              ? { backgroundColor: COLORS.azul, borderColor: COLORS.azul }
                              : { borderColor: COLORS.azul, color: COLORS.azulTexto }}
                          >
                            <Home className="w-4 h-4 inline mr-1" />
                            Retiro en local
                            {listaActual === 2 && <div className="text-xs font-normal mt-0.5">5% descuento</div>}
                          </button>
                          <button
                            onClick={() => setModalidadEntrega('envio')}
                            className={`p-3 rounded-lg border-2 text-sm font-bold transition-all ${modalidadEntrega === 'envio' ? 'text-white' : 'bg-white'}`}
                            style={modalidadEntrega === 'envio' 
                              ? { backgroundColor: COLORS.azul, borderColor: COLORS.azul }
                              : { borderColor: COLORS.azul, color: COLORS.azulTexto }}
                          >
                            <Truck className="w-4 h-4 inline mr-1" />
                            Envío a domicilio
                            <div className="text-xs font-normal mt-0.5">Sin costo</div>
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5">Solo hacemos envíos en Bahía Blanca, Punta Alta y Médanos.</p>
                        {listaActual === 2 && modalidadEntrega === 'envio' && (
                          <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2 mt-2">
                            ⚠️ El 5% de descuento no aplica con envío a domicilio.
                          </div>
                        )}
                      </div>
                    )}

                    {/* Selección de dirección de envío (cuando eligió envío) */}
                    {puedeElegirEnvio && modalidadEntrega === 'envio' && (
                      <div>
                        <p className="text-sm font-bold mb-2" style={{ color: COLORS.azulTexto }}>¿A qué dirección lo enviamos?</p>
                        {cargandoDirecciones ? (
                          <div className="text-sm text-gray-500 py-2">Cargando tus direcciones…</div>
                        ) : direccionesEnvio.length === 0 ? (
                          <div className="text-sm text-gray-600 bg-gray-50 border rounded-lg p-3">
                            Todavía no tenés direcciones de envío cargadas.
                            <button onClick={() => setMostrarDirecciones(true)} className="block mt-2 text-white font-bold px-3 py-2 rounded-lg" style={{ backgroundColor: COLORS.azul }}>
                              + Cargar una dirección
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {direccionesEnvio.map(d => (
                              <button key={d.id} onClick={() => setDireccionElegida(d.id)}
                                className={`w-full text-left p-3 rounded-lg border-2 transition-all ${direccionElegida === d.id ? '' : 'bg-white'}`}
                                style={direccionElegida === d.id ? { borderColor: COLORS.azul, backgroundColor: '#eff6ff' } : { borderColor: '#e5e7eb' }}>
                                <div className="flex items-center gap-2">
                                  {d.etiqueta && <span className="font-bold text-sm text-gray-900">{d.etiqueta}</span>}
                                  {d.favorita && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Predeterminada</span>}
                                  {direccionElegida === d.id && <Check className="w-4 h-4 ml-auto" style={{ color: COLORS.azulTexto }} />}
                                </div>
                                <div className="text-sm text-gray-700">{d.direccion}</div>
                                <div className="text-xs text-gray-500">{d.ciudad}</div>
                              </button>
                            ))}
                            <button onClick={() => setMostrarDirecciones(true)} className="text-sm font-bold" style={{ color: COLORS.azulTexto }}>
                              + Agregar o editar direcciones
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Calendario de retiro (cuando la entrega es retiro) */}
                    {(!puedeElegirEnvio || modalidadEntrega === 'retiro') && (
                      <div>
                        <p className="text-sm font-bold mb-1" style={{ color: COLORS.azulTexto }}>
                          <Home className="w-4 h-4 inline mr-1" />¿Qué día retirás?
                        </p>
                        <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2 mb-2">
                          Demora mínima de 24hs. Para casos excepcionales, comunicate al{' '}
                          <a href={`https://wa.me/${WHATSAPP_DISTRIBUIDORA}`} target="_blank" rel="noopener noreferrer" className="font-bold underline">
                            {TELEFONO_DISTRIBUIDORA_VISIBLE}
                          </a>.
                        </div>
                        <CalendarioRetiro
                          feriados={feriados}
                          seleccionado={diaRetiro}
                          onSeleccionar={setDiaRetiro}
                        />
                        <p className="text-xs text-gray-400 mt-1">
                          Lun a Vie 7:30–15:30 · Sáb 8:30–11:30 · Dom cerrado
                        </p>
                      </div>
                    )}

                    {/* Observaciones del pedido */}
                    <div>
                      <p className="text-sm font-bold mb-1" style={{ color: COLORS.azulTexto }}>Observaciones (opcional)</p>
                      <textarea
                        value={observacionesPedido}
                        onChange={(e) => setObservacionesPedido(e.target.value)}
                        placeholder="Agregá una observación (opcional)"
                        rows={2}
                        className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-600 text-sm resize-none"
                      />
                    </div>

                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span className="font-semibold">{formatearPrecio(subtotalCarrito)}</span>
                    </div>
                    {tieneDescuento && (
                      <div className="flex justify-between text-sm text-green-700">
                        <span>Descuento 5% (retiro):</span>
                        <span className="font-semibold">-{formatearPrecio(descuento)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-lg font-black pt-2 border-t">
                      <span>TOTAL:</span>
                      <span style={{ color: COLORS.azulTexto }}>{formatearPrecio(totalCarrito)}</span>
                    </div>

                    {pedidoError && (
                      <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>{pedidoError}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Pie fijo: solo el botón de enviar, siempre visible y accesible */}
            {Object.keys(carrito).length > 0 && (
              <div className="border-t p-4">
                <button
                  onClick={enviarPedido}
                  disabled={enviandoPedido}
                  className="w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors text-white disabled:bg-gray-300 disabled:cursor-not-allowed"
                  style={{ backgroundColor: !enviandoPedido ? '#16a34a' : undefined }}
                >
                  <Send className="w-5 h-5" />{enviandoPedido ? 'Enviando pedido…' : 'Confirmar y enviar pedido'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Wrapper: decide entre el panel de administración (dirección secreta) y el catálogo.
// ============================================================
//  MÓDULO VENDEDOR (V2) — login, cartera, levantar pedido con descuento
// ============================================================
function PanelVendedor() {
  const C = NARANJA_VEND;
  const fmt = (n) => '$' + Math.round(n).toLocaleString('es-AR');

  // Sesión
  const [token, setToken] = useState(() => { try { return window.localStorage.getItem('sanras_vend_token') || ''; } catch (e) { return ''; } });
  const [vendedor, setVendedor] = useState(null);
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [errorLogin, setErrorLogin] = useState('');
  const [entrando, setEntrando] = useState(false);

  // Datos
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(false);

  // Pedido en curso
  const [clienteActivo, setClienteActivo] = useState(null);  // { codigo, nombre, lista }
  const [productos, setProductos] = useState([]);
  const [cargandoCat, setCargandoCat] = useState(false);
  const [carrito, setCarrito] = useState({});   // codigo -> { cantidad, descuento }
  const [busca, setBusca] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [vista, setVista] = useState('clientes');  // 'clientes' | 'pedido' | 'estadisticas'
  const [errorMsg, setErrorMsg] = useState('');

  // Estadísticas
  const [stats, setStats] = useState(null);

  useEffect(() => { if (token) cargarSesion(); /* eslint-disable-next-line */ }, []);

  async function login() {
    setErrorLogin(''); setEntrando(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/vendedor/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password })
      });
      const data = await r.json();
      if (data.ok) {
        setToken(data.token); setVendedor(data.vendedor);
        try { window.localStorage.setItem('sanras_vend_token', data.token); } catch (e) {}
        cargarClientes(data.token);
      } else setErrorLogin(data.motivo || 'No se pudo entrar.');
    } catch (e) { setErrorLogin('No se pudo conectar.'); }
    finally { setEntrando(false); }
  }

  async function cargarSesion() {
    setCargando(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/vendedor/clientes`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      const data = await r.json();
      if (data.ok) { setVendedor(data.vendedor); setClientes(data.clientes || []); }
      else { salir(); }  // token vencido
    } catch (e) {}
    finally { setCargando(false); }
  }

  async function cargarClientes(tk) {
    setCargando(true);
    try {
      const r = await fetch(`${BACKEND_URL}/api/vendedor/clientes`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tk || token })
      });
      const data = await r.json();
      if (data.ok) { setVendedor(data.vendedor); setClientes(data.clientes || []); }
    } catch (e) {}
    finally { setCargando(false); }
  }

  function salir() {
    try { window.localStorage.removeItem('sanras_vend_token'); } catch (e) {}
    setToken(''); setVendedor(null); setClientes([]); setClienteActivo(null); setVista('clientes');
  }

  async function elegirCliente(c) {
    setClienteActivo(c); setVista('pedido'); setCarrito({}); setBusca(''); setResultado(null); setErrorMsg('');
    setCargandoCat(true); setProductos([]);
    try {
      const r = await fetch(`${BACKEND_URL}/api/vendedor/catalogo`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, codigoCliente: c.codigo })
      });
      const data = await r.json();
      if (data.ok) setProductos(data.productos || []);
      else setErrorMsg(data.motivo || 'No se pudo cargar el catálogo.');
    } catch (e) { setErrorMsg('No se pudo conectar.'); }
    finally { setCargandoCat(false); }
  }

  // Carrito helpers
  const cant = (cod) => (carrito[cod] ? carrito[cod].cantidad : 0);
  const desc = (cod) => (carrito[cod] ? carrito[cod].descuento : 0);
  function fijarCant(cod, n) {
    const q = Math.max(0, parseInt(n) || 0);
    setCarrito(c => {
      const copia = { ...c };
      if (q === 0) delete copia[cod];
      else copia[cod] = { cantidad: q, descuento: copia[cod] ? copia[cod].descuento : 0 };
      return copia;
    });
  }
  function fijarDesc(cod, n) {
    let d = parseFloat(n) || 0; if (d < 0) d = 0; if (d > 100) d = 100;
    setCarrito(c => ({ ...c, [cod]: { cantidad: c[cod] ? c[cod].cantidad : 1, descuento: d } }));
  }

  const prodDe = (cod) => productos.find(p => p.codigo === cod);
  const precioDe = (p) => p ? (p.precio || 0) : 0;
  const filtrados = busca.trim().length >= 2
    ? productos.filter(p => {
        const t = busca.toLowerCase();
        return (p.descripcion || '').toLowerCase().includes(t)
          || (p.descripcionOriginal || '').toLowerCase().includes(t)
          || (p.codigo || '').toLowerCase().includes(t)
          || (p.marca || '').toLowerCase().includes(t);
      }).slice(0, 20)
    : [];

  const enCarrito = Object.keys(carrito).map(cod => prodDe(cod)).filter(Boolean);
  const totalPedido = enCarrito.reduce((s, p) => s + precioDe(p) * cant(p.codigo) * (1 - desc(p.codigo) / 100), 0);
  const totalUnidades = enCarrito.reduce((s, p) => s + cant(p.codigo), 0);

  async function enviarPedido() {
    setEnviando(true); setErrorMsg('');
    try {
      const items = enCarrito.map(p => ({ codigoArticulo: p.codigo, cantidad: cant(p.codigo), descuento: desc(p.codigo) }));
      const r = await fetch(`${BACKEND_URL}/api/vendedor/pedido`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, codigoCliente: clienteActivo.codigo, items })
      });
      const data = await r.json();
      if (data.ok) setResultado(data);
      else setErrorMsg(data.motivo || 'No se pudo enviar el pedido.');
    } catch (e) { setErrorMsg('No se pudo conectar.'); }
    finally { setEnviando(false); }
  }

  async function cargarEstadisticas() {
    setVista('estadisticas'); setStats(null);
    try {
      const r = await fetch(`${BACKEND_URL}/api/vendedor/estadisticas`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      const data = await r.json();
      if (data.ok) setStats(data.estadisticas);
    } catch (e) {}
  }

  // --- LOGIN ---
  if (!token || !vendedor) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: C.fondo }}>
        <div className="bg-white rounded-2xl shadow-lg max-w-sm w-full p-6">
          <div className="text-center mb-5">
            <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-2" style={{ backgroundColor: C.principal }}>
              <Users className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-xl font-black" style={{ color: C.oscuro }}>Acceso Vendedores</h1>
            <p className="text-sm text-gray-500">Distribuidora San-Ras</p>
          </div>
          {errorLogin && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{errorLogin}</div>}
          <input value={usuario} onChange={e => setUsuario(e.target.value)} placeholder="Usuario"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 mb-2" autoFocus />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Contraseña"
            onKeyDown={e => { if (e.key === 'Enter') login(); }}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 mb-3" />
          <button onClick={login} disabled={entrando}
            className="w-full py-3 rounded-lg font-bold text-white" style={{ backgroundColor: C.principal }}>
            {entrando ? 'Entrando…' : 'Entrar'}
          </button>
        </div>
      </div>
    );
  }

  // --- PANTALLA DE ÉXITO ---
  if (resultado) {
    return (
      <div className="min-h-screen p-6 text-center" style={{ backgroundColor: C.fondo }}>
        <div className="max-w-sm mx-auto pt-10">
          <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4" style={{ backgroundColor: C.principal }}>
            <Check className="w-9 h-9 text-white" />
          </div>
          <h2 className="text-xl font-black mb-1" style={{ color: C.oscuro }}>¡Pedido cargado!</h2>
          <p className="text-gray-600 text-sm mb-4">Se cargó el pedido de {clienteActivo.nombre}.</p>
          <div className="bg-white rounded-xl p-4 border text-left space-y-1 mb-5">
            {resultado.numeroPedido && <div className="flex justify-between text-sm"><span className="text-gray-500">Nº de pedido</span><strong>{resultado.numeroPedido}</strong></div>}
            <div className="flex justify-between text-sm"><span className="text-gray-500">Artículos</span><strong>{resultado.totalItems}</strong></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Total</span><strong>{fmt(resultado.total)}</strong></div>
          </div>
          <div className="space-y-2">
            <button onClick={() => { setResultado(null); setClienteActivo(null); setVista('clientes'); }}
              className="w-full py-3 rounded-lg font-bold text-white" style={{ backgroundColor: C.principal }}>Hacer otro pedido</button>
            <button onClick={cargarEstadisticas} className="w-full py-2 rounded-lg font-bold border" style={{ borderColor: C.claro, color: C.oscuro }}>Ver mis estadísticas</button>
          </div>
        </div>
      </div>
    );
  }

  // --- HEADER común ---
  const Header = (
    <header className="sticky top-0 z-30 shadow" style={{ backgroundColor: C.principal }}>
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between text-white">
        <div className="min-w-0">
          <div className="font-black uppercase truncate">{vendedor.nombre}</div>
          <div className="text-xs" style={{ color: '#fed7aa' }}>Vendedor · San-Ras</div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => { setVista('clientes'); setClienteActivo(null); }} className="px-2.5 py-1.5 rounded-md text-xs font-bold" style={vista==='clientes'?{backgroundColor:'white',color:C.oscuro}:{color:'white'}}>Clientes</button>
          <button onClick={cargarEstadisticas} className="px-2.5 py-1.5 rounded-md text-xs font-bold" style={vista==='estadisticas'?{backgroundColor:'white',color:C.oscuro}:{color:'white'}}>Estadísticas</button>
          <button onClick={salir} className="px-2.5 py-1.5 rounded-md text-xs font-bold bg-white/20 hover:bg-white/30">Salir</button>
        </div>
      </div>
    </header>
  );

  // --- VISTA CLIENTES ---
  if (vista === 'clientes') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: C.fondo }}>
        {Header}
        <div className="max-w-3xl mx-auto p-4">
          <h2 className="font-bold mb-3" style={{ color: C.oscuro }}>Mis clientes ({clientes.length})</h2>
          {cargando ? <p className="text-gray-500">Cargando…</p>
            : clientes.length === 0 ? <p className="text-gray-500 text-sm">Todavía no tenés clientes asignados. Pedile al administrador que te cargue tu cartera.</p>
            : (
              <div className="space-y-2">
                {clientes.map(c => (
                  <button key={c.codigo} onClick={() => elegirCliente(c)}
                    className="w-full flex items-center gap-3 bg-white rounded-lg border p-3 text-left hover:shadow transition-shadow">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-gray-900 truncate">{c.nombre}</div>
                      <div className="text-xs text-gray-500">Código {c.codigo} · Lista {c.lista}</div>
                    </div>
                    <ChevronRight className="w-5 h-5" style={{ color: C.principal }} />
                  </button>
                ))}
              </div>
            )}
        </div>
      </div>
    );
  }

  // --- VISTA ESTADÍSTICAS ---
  if (vista === 'estadisticas') {
    return (
      <div className="min-h-screen" style={{ backgroundColor: C.fondo }}>
        {Header}
        <div className="max-w-3xl mx-auto p-4">
          <h2 className="font-bold mb-3" style={{ color: C.oscuro }}>Mis estadísticas</h2>
          {!stats ? <p className="text-gray-500">Cargando…</p> : (
            <>
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="bg-white rounded-lg border p-3 text-center">
                  <div className="text-lg font-black" style={{ color: C.oscuro }}>{fmt(stats.totalVendido)}</div>
                  <div className="text-xs text-gray-500">Vendido</div>
                </div>
                <div className="bg-white rounded-lg border p-3 text-center">
                  <div className="text-lg font-black" style={{ color: C.oscuro }}>{stats.cantPedidos}</div>
                  <div className="text-xs text-gray-500">Pedidos</div>
                </div>
                <div className="bg-white rounded-lg border p-3 text-center">
                  <div className="text-lg font-black" style={{ color: C.oscuro }}>{stats.totalUnidades}</div>
                  <div className="text-xs text-gray-500">Unidades</div>
                </div>
              </div>
              <h3 className="text-sm font-bold text-gray-600 mb-2">Lo que más vendiste</h3>
              {stats.articulos.length === 0 ? <p className="text-sm text-gray-400">Todavía no cargaste pedidos.</p> : (
                <div className="space-y-1">
                  {stats.articulos.map((a, i) => (
                    <div key={i} className="flex items-center gap-2 bg-white rounded border p-2 text-sm">
                      <span className="flex-1 truncate">{a.descripcion || a.codigo}</span>
                      <span className="font-bold">{a.cantidad} u</span>
                      <span className="text-xs text-gray-500 w-20 text-right">{fmt(a.importe)}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // --- VISTA PEDIDO (catálogo del cliente, buscador desplegable + descuento) ---
  return (
    <div className="min-h-screen" style={{ backgroundColor: C.fondo }}>
      {Header}
      <div className="max-w-3xl mx-auto p-4 pb-40">
        <div className="flex items-center gap-2 mb-3">
          <button onClick={() => { setVista('clientes'); setClienteActivo(null); }} className="text-sm flex items-center gap-1" style={{ color: C.oscuro }}>
            <ChevronLeft className="w-4 h-4" /> Volver
          </button>
          <div className="flex-1" />
        </div>
        <div className="bg-white rounded-lg border p-3 mb-3">
          <div className="font-black uppercase" style={{ color: C.oscuro }}>{clienteActivo.nombre}</div>
          <div className="text-xs text-gray-500">Código {clienteActivo.codigo} · Lista {clienteActivo.lista} (precios de este cliente)</div>
        </div>

        {errorMsg && <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{errorMsg}</div>}

        {cargandoCat ? <p className="text-gray-500">Cargando catálogo…</p> : (
          <>
            {/* Buscador */}
            <div className="relative mb-3">
              <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="🔍 Buscar producto por nombre, marca o código…"
                className="w-full px-4 py-3 rounded-lg border bg-white" style={{ borderColor: C.claro }} />
              {busca.trim().length >= 2 && (
                <div className="border rounded-lg mt-1 max-h-72 overflow-y-auto bg-white shadow">
                  {filtrados.length === 0 && <p className="text-xs text-gray-400 px-3 py-2">Sin resultados.</p>}
                  {filtrados.map(p => {
                    const q = cant(p.codigo);
                    return (
                      <div key={p.codigo} className="flex items-center gap-2 px-3 py-2 border-b last:border-0" style={q>0?{backgroundColor:C.fondo}:{}}>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold truncate">{p.descripcion || p.codigo}</div>
                          <div className="text-xs text-gray-400 truncate">{p.marca} · {p.codigo} · {fmt(precioDe(p))}{p.sinStock ? ' · sin stock' : ''}</div>
                        </div>
                        {q > 0 ? (
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button onClick={() => fijarCant(p.codigo, q-1)} className="w-7 h-7 rounded flex items-center justify-center text-white" style={{backgroundColor:C.principal}}><Minus className="w-4 h-4" /></button>
                            <span className="w-7 text-center font-bold">{q}</span>
                            <button onClick={() => fijarCant(p.codigo, q+1)} className="w-7 h-7 rounded flex items-center justify-center text-white" style={{backgroundColor:C.principal}}><Plus className="w-4 h-4" /></button>
                          </div>
                        ) : (
                          <button onClick={() => fijarCant(p.codigo, 1)} className="px-3 py-1.5 rounded-lg text-sm font-bold text-white flex-shrink-0" style={{backgroundColor:C.principal}}>Agregar</button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Carrito con descuento por producto */}
            <h3 className="text-sm font-bold mb-2" style={{ color: C.oscuro }}>Pedido ({enCarrito.length})</h3>
            {enCarrito.length === 0 ? (
              <p className="text-sm text-gray-400">Buscá productos arriba y tocá "Agregar".</p>
            ) : (
              <div className="space-y-2">
                {enCarrito.map(p => {
                  const sub = precioDe(p) * cant(p.codigo) * (1 - desc(p.codigo) / 100);
                  return (
                    <div key={p.codigo} className="bg-white rounded-lg border p-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold truncate">{p.descripcion || p.codigo}</div>
                          <div className="text-xs text-gray-400">{fmt(precioDe(p))} c/u</div>
                        </div>
                        <button onClick={() => fijarCant(p.codigo, 0)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <label className="text-xs text-gray-500">Cant.</label>
                        <input type="number" min="0" value={cant(p.codigo)} onChange={e => fijarCant(p.codigo, e.target.value)}
                          className="w-14 px-2 py-1 rounded border text-center" style={{ borderColor: C.claro }} />
                        <label className="text-xs text-gray-500 ml-2">Desc. %</label>
                        <input type="number" min="0" max="100" value={desc(p.codigo)} onChange={e => fijarDesc(p.codigo, e.target.value)}
                          className="w-16 px-2 py-1 rounded border text-center" style={{ borderColor: C.claro }} />
                        <span className="flex-1 text-right text-sm font-bold">{fmt(sub)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Barra inferior fija: total + enviar */}
      {enCarrito.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-3">
          <div className="max-w-3xl mx-auto flex items-center gap-3">
            <div className="flex-1">
              <div className="text-xs text-gray-500">{totalUnidades} u · {enCarrito.length} art.</div>
              <div className="font-black text-lg" style={{ color: C.oscuro }}>{fmt(totalPedido)}</div>
            </div>
            <button onClick={enviarPedido} disabled={enviando}
              className="px-5 py-3 rounded-lg font-bold text-white flex items-center gap-2" style={{ backgroundColor: C.principal }}>
              <Send className="w-5 h-5" /> {enviando ? 'Enviando…' : 'Cargar pedido'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  let esPanel = false;
  let esVendedor = false;
  try {
    const params = new URLSearchParams(window.location.search);
    esPanel = params.get('panel') === 'adminsanrasdimaria';
    esVendedor = params.get('vendedor') === 'ventassanras';
  } catch (e) { esPanel = false; }

  // Aplicar el tema guardado al arrancar (y una sola vez).
  useEffect(() => { aplicarTema(temaGuardado()); }, []);

  return (
    <>
      <style>{CSS_MODO_OSCURO}</style>
      {esPanel ? <PanelAdmin /> : esVendedor ? <PanelVendedor /> : <CatalogoApp />}
    </>
  );
}
