export const usuario = {
  nombre: 'Ana Lopez',
  email: 'analopez@gmail.com',
  avatar: null,
};

export const noticias = [
  {
    id: '1',
    titulo: 'Día Mundial de la Alimentación',
    descripcion:
      'Únete a Hambre Cero y lucha contra el hambre en todo el mundo. Este año nos enfocamos en comunidades vulnerables.',
    fecha: '09.09.2023',
    imagen: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=400',
  },
  {
    id: '2',
    titulo: 'Nuevo Centro de Distribución Abierto',
    descripcion:
      'Descubre cómo estamos llevando alimentos a los más necesitados con nuestro nuevo centro en la región.',
    fecha: '06.08.2022',
    imagen: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=400',
  },
  {
    id: '3',
    titulo: 'Meta de Donaciones Alcanzada',
    descripcion:
      'Gracias a tu generosidad hemos alcanzado nuestra meta mensual de donaciones. ¡Juntos hacemos la diferencia!',
    fecha: '15.07.2023',
    imagen: 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400',
  },
  {
    id: '4',
    titulo: '500 Familias Beneficiadas Este Mes',
    descripcion:
      'Gracias a las donaciones recibidas, este mes logramos entregar canastas de alimentos a más de 500 familias en situación vulnerable.',
    fecha: '20.03.2026',
    imagen: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=400',
  },
  {
    id: '5',
    titulo: 'Campaña Escolar: Ningún Niño con Hambre',
    descripcion:
      'Lanzamos nuestra nueva campaña para garantizar que todos los niños en edad escolar tengan acceso a una alimentación adecuada.',
    fecha: '10.03.2026',
    imagen: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400',
  },
];

export const historial = [
  { id: '1', tipo: 'Donación', monto: '$20', estado: null, fecha: '12/03/2026' },
  { id: '2', tipo: 'Donación', monto: '$10', estado: null, fecha: '05/02/2026' },
  { id: '3', tipo: 'Solicitud de ayuda', monto: null, estado: 'En revisión', fecha: '28/01/2026' },
  { id: '4', tipo: 'Solicitud de ayuda', monto: null, estado: 'Aprobada', fecha: '10/01/2026' },
];

export const metaDonaciones = {
  actual: 7500,
  meta: 10000,
};
