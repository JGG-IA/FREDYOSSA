/* =====================================================================
   TEXTOS Y FOTOS DEL SITIO
   Estos son los textos de fábrica. Lo que se cambie en el panel
   "Administrar → Textos y fotos" reemplaza lo de aquí sin tocar este archivo.
   ===================================================================== */
window.SITIO_DEFAULT = {
  fredy: {
    nombre: 'Fredy Ossa',
    pregunta: '¿Quién es?',
    etiquetas: 'Esposo · Padre de 6 hijos · Egresado de Filosofía · Empresario',
    bio: 'Soy un hombre de familia y empresario que busca transformar la manera de vivir la fe, el trabajo y la vida cotidiana.',
    foto: 'img/familia.webp',
    instagram: 'fredyossa_'
  },
  ictus: {
    resumen: 'Formación humana, empresarial y laboral para personas, equipos y empresas.',
    etiqueta: 'Empresa',
    lema: 'Cambiando vidas, cambiamos empresas',
    descripcion: 'A través de ICTUS acompañamos con formación, encuentros y experiencias, a personas, equipos y empresas a crecer desde el *ser* para transformar su *hacer*.',
    pilar1_titulo: 'Formación', pilar1_texto: 'Procesos para crecer como persona y como profesional.',
    pilar2_titulo: 'Encuentros', pilar2_texto: 'Espacios para reunir a personas y equipos alrededor de un propósito.',
    pilar3_titulo: 'Experiencias', pilar3_texto: 'Vivencias que transforman el hacer desde el ser.',
    cursos_titulo: 'Academia',
    cursos_texto: 'Formación en liderazgo, orden y habilidades laborales, a tu ritmo y desde cualquier lugar.',
    publico_titulo: 'Para empresarios, emprendedores y colaboradores',
    publico_texto: 'que buscan formación en liderazgo, orden y habilidades laborales.',
    temas: 'Liderazgo, Orden, Habilidades laborales',
    foto: 'img/fredy-ictus.webp',
    instagram: 'ictus.comunidadlaboral'
  },
  espiritualidad: {
    resumen: 'Apostolado digital: el trabajo como camino de santificación y servicio.',
    etiqueta: 'Apostolado digital',
    lema: 'El trabajo como camino de santificación y servicio a los demás.',
    descripcion: 'Inspirado en mi experiencia personal y en las enseñanzas de San Juan Pablo II, comparto una espiritualidad que invita a *descubrir el trabajo como camino de santificación* y servicio a los demás.',
    pilar1_titulo: 'Apostolado', pilar1_texto: 'Un apostolado digital para llevar la fe al lugar donde pasamos la mayor parte del día.',
    pilar2_titulo: 'Fe', pilar2_texto: 'Vivir el trabajo como camino de fe, desde las enseñanzas de San Juan Pablo II.',
    pilar3_titulo: 'Servicio', pilar3_texto: 'Descubrir en el trabajo una forma concreta de servir a los demás.',
    publico_titulo: 'Para quienes desean vivir el trabajo como camino de fe',
    publico_texto: 'desde las enseñanzas de San Juan Pablo II.',
    temas: 'Trabajo, Santificación, Vida cotidiana',
    foto: 'img/fredy-espiritualidad.webp',
    instagram: 'espiritualidad.trabajo'
  }
};

// Cursos que se muestran mientras la academia no está conectada
window.SITIO_CURSOS_DEFAULT = [
  { id: 'sinapsia', title: 'Taller SinapsIA', description: 'Un taller de ICTUS Comunidad Laboral, dictado por Fredy Ossa.', cover: 'sinapsia.webp' }
];

// Campos que aparecen en el panel "Textos y fotos" (tipo: linea, parrafo, foto)
window.SITIO_CAMPOS = [
  { sec: 'fredy', titulo: 'Inicio · Fredy Ossa', pagina: 'index.html', campos: [
    ['nombre', 'Nombre', 'linea'], ['pregunta', 'Frase sobre el nombre', 'linea'],
    ['etiquetas', 'Línea de datos (separa con ·)', 'linea'], ['bio', 'Presentación', 'parrafo'],
    ['foto', 'Foto principal (mejor con fondo transparente)', 'foto'], ['instagram', 'Usuario de Instagram (sin @)', 'linea']
  ]},
  { sec: 'ictus', titulo: 'ICTUS', pagina: 'index.html#ictus', campos: [
    ['resumen', 'Resumen (aparece en el inicio)', 'parrafo'], ['etiqueta', 'Palabra sobre el título', 'linea'],
    ['lema', 'Lema principal', 'linea'], ['descripcion', 'Descripción (pon *asteriscos* alrededor de las palabras que quieras resaltar)', 'parrafo'],
    ['pilar1_titulo', 'Pilar 1 · título', 'linea'], ['pilar1_texto', 'Pilar 1 · texto', 'parrafo'],
    ['pilar2_titulo', 'Pilar 2 · título', 'linea'], ['pilar2_texto', 'Pilar 2 · texto', 'parrafo'],
    ['pilar3_titulo', 'Pilar 3 · título', 'linea'], ['pilar3_texto', 'Pilar 3 · texto', 'parrafo'],
    ['cursos_titulo', 'Título de la sección de cursos', 'linea'], ['cursos_texto', 'Texto de la sección de cursos', 'parrafo'],
    ['publico_titulo', '¿Para quién es? · título', 'linea'], ['publico_texto', '¿Para quién es? · texto', 'parrafo'],
    ['temas', 'Temas (separados por coma)', 'linea'], ['foto', 'Foto de Fredy (mejor con fondo transparente)', 'foto'],
    ['instagram', 'Usuario de Instagram (sin @)', 'linea']
  ]},
  { sec: 'espiritualidad', titulo: 'Espiritualidad del Trabajo', pagina: 'index.html#espiritualidad', campos: [
    ['resumen', 'Resumen (aparece en el inicio)', 'parrafo'], ['etiqueta', 'Palabra sobre el título', 'linea'],
    ['lema', 'Frase principal', 'linea'], ['descripcion', 'Descripción (pon *asteriscos* alrededor de las palabras que quieras resaltar)', 'parrafo'],
    ['pilar1_titulo', 'Pilar 1 · título', 'linea'], ['pilar1_texto', 'Pilar 1 · texto', 'parrafo'],
    ['pilar2_titulo', 'Pilar 2 · título', 'linea'], ['pilar2_texto', 'Pilar 2 · texto', 'parrafo'],
    ['pilar3_titulo', 'Pilar 3 · título', 'linea'], ['pilar3_texto', 'Pilar 3 · texto', 'parrafo'],
    ['publico_titulo', '¿Para quién es? · título', 'linea'], ['publico_texto', '¿Para quién es? · texto', 'parrafo'],
    ['temas', 'Temas (separados por coma)', 'linea'], ['foto', 'Foto de Fredy (mejor con fondo transparente)', 'foto'],
    ['instagram', 'Usuario de Instagram (sin @)', 'linea']
  ]}
];
