import type { TutorialKey, TutorialSlide, TutorialStep } from './tutorial';

// Textos de todos los tutoriales. Cada `target` debe existir como
// `data-tour="..."` en la vista; si no está visible (p. ej. un botón que
// solo ve el dueño) ese paso se salta solo.
export const TUTORIAL_STEPS: Record<TutorialKey, TutorialStep[]> = {

  // Home: lo que ve cualquier usuario nuevo, tenga o no mascotas.
  'home-general': [
    {
      title: '¡Bienvenido a MyAnimaLog! 🐾',
      text: 'Te mostramos en un minuto para qué sirve cada parte de la app. Puedes saltar el tutorial cuando quieras.',
    },
    {
      target: 'home-profile',
      title: 'Tu perfil',
      text: 'Toca tu foto o tu nombre para editar tus datos, cambiar el idioma o cerrar sesión.',
    },
    {
      target: 'home-menu',
      title: 'Menú',
      text: 'Toca las tres líneas para abrir el menú: ahí están las notificaciones (un punto rojo avisa que tienes nuevas), tus citas, tus veterinarias, el asistente de IA, tu perfil y este tutorial.',
    },
    {
      title: 'Asistente con IA',
      text: 'El botón naranja con el perrito te acompaña en todas las pantallas. Tócalo para abrir un mini chat y pedirle cosas ahí mismo; mantenlo presionado para abrir el chat completo. Puedes moverlo: si lo arrastras a "Ocultar", se queda junto al menú (≡) del Inicio.',
    },
    {
      target: 'home-greeting',
      title: 'Tu saludo del día',
      text: 'Cambia con la hora y con lo que pasa con tus mascotas: te dice lo más importante de hoy (una cita, una vacuna por vencer, un cumpleaños). Toca al perrito: es el mismo asistente de IA.',
    },
    {
      target: 'home-quick-shared',
      title: 'Compartir',
      text: 'Comparte el perfil de tu mascota con familiares o cuidadores. Tú decides si pueden editar o solo ver.',
    },
    {
      target: 'home-quick-add',
      title: 'Agregar mascota',
      text: 'Registra una mascota con su foto, especie, raza, fecha de nacimiento, peso y altura.',
    },
    {
      target: 'home-quick-calendar',
      title: 'Calendario',
      text: 'Abre el calendario general con los eventos de todas tus mascotas juntos.',
    },
    {
      target: 'home-quick-maps',
      title: 'Mapa',
      text: 'Encuentra veterinarias cerca de ti, mira a cuánto están y agenda una cita.',
    },
    {
      target: 'home-calendar-card',
      title: 'Esta semana',
      text: 'Los días con un punto tienen citas o recordatorios. Toca un día para ver lo que tiene, desliza para ver otras semanas y mantén presionada la tarjeta (o toca "Ver calendario") para abrir tu agenda en ese día.',
    },
    {
      target: 'home-vet-card',
      title: 'MyAnimaLogVet',
      text: '"Asociar veterinaria" conecta tu veterinaria para que pueda consultar y actualizar el historial de tu mascota. "Buscar veterinaria" abre el mapa con las más cercanas. Cuando ya tienes una, aparece justo debajo para pedir cita o llamarla.',
    },
  ],

  // Cierre del Home cuando todavía no hay mascotas.
  'home-no-pets': [
    {
      target: 'home-quick-add',
      title: '¡Empieza por aquí!',
      text: 'Agrega tu primera mascota. Cuando lo hagas te mostraremos cómo funciona su tarjeta y su perfil.',
    },
  ],

  // Home con al menos una mascota: "Para hoy" y las tarjetas de "Tus mascotas".
  'home-pets': [
    {
      target: 'home-today',
      title: 'Para hoy',
      text: 'Lo más urgente primero: vacunas o desparasitaciones vencidas o por vencer y tus citas de hoy y mañana. Cada una trae su botón para resolverla. Si no hay nada, te lo decimos.',
    },
    {
      target: 'home-pet-card',
      title: 'Tus mascotas',
      text: 'Cada tarjeta muestra su foto, raza, edad y un aviso de salud (por ejemplo "Vacunas al día" o "Alergia grave"). Tócala para abrir su perfil completo.',
    },
    {
      target: 'home-pet-card',
      title: 'Atajos de cada mascota',
      text: 'Los tres botones de abajo abren sus vacunas, su salud y alergias, y agendar algo para ella. Si tienes varias, desliza hacia los lados; las que te compartieron dicen "A mi cuidado".',
    },
  ],

  'pet-profile': [
    {
      title: 'El perfil de tu mascota',
      text: 'Aquí está toda su información: salud, vacunas, citas y documentos. Veamos cada sección.',
    },
    {
      target: 'pp-menu',
      title: 'Menú de opciones',
      text: 'Agenda una cita rápida, edita la información, filtra vacunas, mira quién tiene acceso compartido o elimina la mascota.',
    },
    {
      target: 'pp-card',
      title: 'Identidad',
      text: 'Foto, nombre, raza y edad. Toca la foto para verla en grande.',
    },
    {
      target: 'pp-stats',
      title: 'Datos básicos',
      text: 'Edad, peso, sexo y altura. Se actualizan cuando editas la información de la mascota.',
    },
    {
      target: 'pp-medical',
      title: 'Historial médico',
      text: 'Visitas veterinarias, tratamientos, exámenes de laboratorio y cirugías con su número de registros. Toca una categoría o "Ver todo" para entrar.',
    },
    {
      target: 'pp-vaccines',
      title: 'Vacunas',
      text: 'La barra muestra cuántas vacunas lleva aplicadas y cuál es la próxima dosis. "Agregar" registra una nueva y "Ver vacunas" abre su línea de vida.',
    },
    {
      target: 'pc-header',
      title: 'Calendario de la mascota',
      text: 'El número indica cuántos eventos tiene este mes. Con el botón + agendas una cita, vacuna o medicamento solo para esta mascota.',
    },
    {
      target: 'pc-grid',
      title: 'Días con eventos',
      text: 'Los puntos de colores marcan los días con eventos; cada color es un tipo (cita, vacuna, medicamento...). Toca un día para ver sus eventos abajo.',
    },
    {
      target: 'pc-menu',
      title: 'Lista de eventos',
      text: 'Cambia entre los eventos del día seleccionado y todos los del mes. Toca un evento para ver el detalle, editarlo o eliminarlo.',
    },
    {
      target: 'pp-docs',
      title: 'Documentos',
      text: 'Guarda certificados, recetas o resultados en PDF o imagen para tenerlos siempre a mano.',
    },
  ],

  'medical-history': [
    {
      target: 'mh-tabs',
      title: 'Historial médico',
      text: 'Está dividido en cuatro secciones: consultas veterinarias, tratamientos con sus medicamentos, exámenes de laboratorio y cirugías.',
    },
    {
      target: 'mh-card',
      title: 'Registros',
      text: 'Aquí aparecen los registros de la sección elegida. En laboratorio, los resultados normales se ven en azul y los fuera de rango en rojo.',
    },
    {
      target: 'mh-add',
      title: 'Registrar',
      text: 'Agrega un nuevo registro en la sección en la que estás.',
    },
  ],

  'vaccine-timeline': [
    {
      target: 'vt-summary',
      title: 'Resumen de vacunas',
      text: 'Cuántas vacunas están aplicadas, pendientes o retrasadas. La barra y los colores de la leyenda te lo muestran de un vistazo.',
    },
    {
      target: 'vt-years',
      title: 'Filtrar por año',
      text: 'Elige un año para ver solo las vacunas de ese periodo.',
    },
    {
      target: 'vt-list',
      title: 'Línea de vida',
      text: 'Cada vacuna en orden, con su fecha y estado. Tócala para ver el detalle.',
    },
  ],

  'calendar': [
    {
      target: 'cal-header',
      title: 'Tu calendario',
      text: 'Reúne los eventos de todas tus mascotas; sus fotos aparecen arriba.',
    },
    {
      target: 'cal-menu',
      title: 'Vistas y nuevo evento',
      text: 'Cambia entre vista por día, semana o mes, o agrega un evento nuevo.',
    },
    {
      target: 'cal-nav',
      title: 'Navegar',
      text: 'Usa las flechas para moverte al día, semana o mes anterior o siguiente.',
    },
    {
      target: 'cal-events',
      title: 'Eventos',
      text: 'Cada evento tiene el color de su tipo. Tócalo para ver el detalle; con el lápiz lo editas y con la papelera lo eliminas.',
    },
  ],

  'maps': [
    {
      target: 'maps-search',
      title: 'Buscar por nombre',
      text: 'Escribe el nombre de una veterinaria y elige una de las sugerencias para verla en el mapa.',
    },
    {
      target: 'maps-map',
      title: 'Veterinarias cerca de ti',
      text: 'Cada pin morado es una veterinaria en un radio de 5 km. Tócalo para ver su información. Si mueves el mapa, toca "Buscar en esta zona" para buscar ahí.',
    },
    {
      target: 'maps-list',
      title: 'Lista por distancia',
      text: 'Las mismas veterinarias ordenadas de la más cercana a la más lejana. Al tocar una puedes agendar una cita en tu calendario, llamar o ver cómo llegar: la ruta se dibuja en morado en el mapa, en carro, moto o a pie.',
    },
    {
      target: 'maps-recenter',
      title: 'Tu ubicación',
      text: 'Vuelve a centrar el mapa donde estás y busca de nuevo.',
    },
  ],
};

// Tutorial con imágenes. Guarda las capturas en src/assets/images/Tutorial/
// con estos nombres; mientras no existan se muestra un marcador.
export const TUTORIAL_GALLERY: TutorialSlide[] = [
  {
    image: 'assets/images/Tutorial/01-home.png',
    title: 'Inicio',
    text: 'Tu saludo del día, lo que hay para hoy, accesos rápidos, tus mascotas, la semana y tu veterinaria.',
  },
  {
    image: 'assets/images/Tutorial/02-add-pet.png',
    title: 'Agregar mascota',
    text: 'Registra a tu mascota con su foto y sus datos básicos.',
  },
  {
    image: 'assets/images/Tutorial/03-pet-profile.png',
    title: 'Perfil de la mascota',
    text: 'Datos básicos, historial médico, vacunas, calendario y documentos.',
  },
  {
    image: 'assets/images/Tutorial/04-medical-history.png',
    title: 'Historial médico',
    text: 'Consultas, tratamientos, laboratorio y cirugías.',
  },
  {
    image: 'assets/images/Tutorial/05-vaccines.png',
    title: 'Vacunas',
    text: 'Registra vacunas y sigue su línea de vida.',
  },
  {
    image: 'assets/images/Tutorial/06-calendar.png',
    title: 'Calendario',
    text: 'Agenda citas, vacunas y medicamentos y velos por día, semana o mes.',
  },
  {
    image: 'assets/images/Tutorial/07-shared.png',
    title: 'Perfiles compartidos',
    text: 'Invita a otras personas a cuidar a tu mascota.',
  },
  {
    image: 'assets/images/Tutorial/09-maps.png',
    title: 'Veterinarias cerca',
    text: 'Encuentra veterinarias, mira a cuánto están y agenda tu cita.',
  },
  {
    image: 'assets/images/Tutorial/08-vet.png',
    title: 'MyAnimaLogVet',
    text: 'Asocia o busca una veterinaria.',
  },
];
