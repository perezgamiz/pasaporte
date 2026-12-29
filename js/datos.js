/*
  DATOS DEL PASAPORTE
  -------------------
  Para añadir un viaje nuevo:
   - Si la ciudad ya existe: añade la fecha a su lista "visitas" (formato "AAAA-MM").
   - "frase" (opcional): un comentario corto que sale debajo de las fotos.
   - "extras" (opcional): sellos pequeños de escala (transito), de concierto o de una tapa (tapa).
   - "fotoApaisada" (opcional): true si la primera foto es horizontal.
   - Si es una ciudad nueva: copia un bloque de "ciudades", cambia los datos y
     añade su sello y su paisaje en js/sellos.js (mismo "id").
   - Las fotos van en la carpeta fotos/.
  Cada ciudad ocupa una doble página del pasaporte.
*/
window.PASAPORTE = {
  titulares: 'Marina · Dani',
  expedicion: { fecha: '08 DIC 2025', lugar: 'Cadaqués' },
  fotoTitulares: 'fotos/cadaques-1.jpg',

  ciudades: [
    {
      id: 'cadaques', nombre: 'Cadaqués', region: 'Costa Brava', pais: 'España', codigo: 'CDQ',
      visitas: ['2025-08', '2025-12', '2026-09'],
      fotos: ['fotos/cadaques-3.jpg', 'fotos/cadaques-2.jpg']
    },
    {
      id: 'andorra', nombre: 'Andorra', region: 'Pirineos', pais: 'Andorra', codigo: 'AND',
      visitas: ['2025-10'],
      fotos: ['fotos/andorra-1.jpg']
    },
    {
      id: 'tamarit', nombre: 'Tamarit', region: 'Costa Daurada', pais: 'España', codigo: 'TMR',
      visitas: ['2026-01'],
      fotos: ['fotos/tamarit-3.jpg', 'fotos/tamarit-1.jpg']
    },
    {
      id: 'venecia', nombre: 'Venezia', region: 'Véneto', pais: 'Italia', codigo: 'VCE',
      visitas: ['2026-03'],
      extras: [{ tipo: 'transito', nombre: 'Murano', fecha: '2026-03' }, { tipo: 'transito', nombre: 'Burano', fecha: '2026-03' }],
      fotos: ['fotos/venecia-1.jpg', 'fotos/venecia-3.jpg']
    },
    {
      id: 'madrid', nombre: 'Madrid', region: '', pais: 'España', codigo: 'MAD',
      visitas: ['2026-06'],
      extras: [{ tipo: 'concierto', nombre: 'Bad Bunny', fecha: '2026-06' }],
      fotos: ['fotos/madrid-2.jpg', 'fotos/madrid-1.jpg']
    },
    {
      id: 'sevilla', nombre: 'Sevilla', region: 'Andalucía', pais: 'España', codigo: 'SVQ',
      visitas: ['2026-07'],
      fotos: ['fotos/sevilla-1.jpg', 'fotos/sevilla-2.jpg']
    },
    {
      id: 'cadiz', nombre: 'Cádiz', region: 'Andalucía', pais: 'España', codigo: 'CDZ',
      visitas: ['2026-07'],
      fotos: ['fotos/cadiz-2.jpg', 'fotos/cadiz-1.jpg']
    },
    {
      id: 'malaga', nombre: 'Málaga', region: 'Andalucía', pais: 'España', codigo: 'AGP',
      visitas: ['2026-07'],
      fotos: ['fotos/malaga-3.jpg', 'fotos/malaga-4.jpg', 'fotos/malaga-2.jpg']
    },
    {
      id: 'granada', nombre: 'Granada', region: 'Andalucía', pais: 'España', codigo: 'GRX',
      visitas: ['2026-07'],
      fotos: ['fotos/granada-1.jpg']
    },
    {
      id: 'zaragoza', nombre: 'Zaragoza', region: 'Aragón', pais: 'España', codigo: 'ZAZ',
      visitas: ['2026-12'],
      extras: [{ tipo: 'tapa', nombre: 'El Champi', fecha: '2026-12' }],
      fotoApaisada: true,
      fotos: ['fotos/zaragoza-1.jpg', 'fotos/zaragoza-2.jpg']
    }
  ],

  // destinos pendientes: cuando vayamos, se pasan a "ciudades" con su fecha y sus fotos
  proximos: [
    { id: 'paris', nombre: 'París', pais: 'Francia' }
  ]

};
