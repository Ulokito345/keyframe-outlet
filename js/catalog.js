/* Keyframe Outlet — catálogo de broma.
   Nada de esto se vende ni se descarga. Los nombres de productos reales
   aparecen solo como texto; esta tienda es inventada y no es oficial de nadie. */
(function () {
  'use strict';

  var categories = [
    { id: 'software', name: 'Software', emoji: '🧊' },
    { id: 'libros', name: 'Libros', emoji: '📚' },
    { id: 'sims', name: 'Packs de Los Sims', emoji: '🏠' },
    { id: 'juegos', name: 'Juegos', emoji: '🎮' },
    { id: 'patinaje', name: 'Patinaje', emoji: '🛼' },
    { id: 'servicios', name: 'Servicios', emoji: '💼' },
    { id: 'hardware', name: 'Hardware', emoji: '🖊️' }
  ];

  var DOWNLOAD = { software: true, sims: true, juegos: true };
  var products = [];

  // o = [oldPrice, price, badge, rating, reviews, stock]
  function add(id, name, category, subtitle, description, o, motif, colors, featured) {
    products.push({
      id: id,
      name: name,
      category: category,
      subtitle: subtitle,
      description: description,
      oldPrice: o[0],
      price: o[1],
      badge: o[2],
      rating: o[3],
      reviews: o[4],
      stock: o[5],
      cta: DOWNLOAD[category] ? 'download' : 'buy',
      motif: motif,
      colors: colors,
      featured: !!featured
    });
  }

  /* ───────────── SOFTWARE ───────────── */
  add('zbrush', 'ZBrush', 'software',
    'Licencia perpetua* (*hasta que cierres la pestaña)',
    'Esculpe 40 millones de polígonos sin pagar ni uno. El proveedor es un primo nuestro que "conoce a alguien".',
    [479, 0, 'OFERTA 0 €', 5.0, 48213, 3], 'clay', ['#ff6b35', '#2b2d42', '#f7c59f'], true);

  add('maya', 'Maya', 'software',
    'Incluye 3 cuelgues gratis al día',
    'El estándar de la industria a precio de chicle. Autoguardado no incluido, como en el original.',
    [1875, 0.99, '-99,9%', 4.8, 20391, 4], 'frames', ['#00b4a6', '#0f2027', '#9be7df']);

  add('blender-premium-deluxe', 'Blender Premium Deluxe', 'software',
    'Ahora de pago, para que lo valores más',
    'Exactamente el mismo Blender gratuito de siempre, pero cobrándote. El donut viene ya modelado.',
    [0, 1.99, 'SUBE DE PRECIO', 4.9, 99999, 9], 'clay', ['#f5792a', '#1d3557', '#e9ecef']);

  add('toon-boom-harmony', 'Toon Boom Harmony', 'software',
    'Edición "Mi jefe no se entera"',
    'Rigging 2D profesional por menos que un café de máquina. Los pegs se descolocan solos, como debe ser.',
    [1140, 0.49, '-99%', 4.7, 8120, 5], 'frames', ['#f72585', '#3a0ca3', '#ffd6e8']);

  add('tvpaint', 'TVPaint Animation', 'software',
    'Con dongle imaginario incluido',
    'Animación tradicional digital con olor a papel. El dongle USB te lo dibujamos nosotros a lápiz.',
    [1250, 0.25, 'CHOLLAZO', 4.8, 3410, 2], 'frames', ['#e63946', '#1d1d2c', '#f1faee']);

  add('cinema-4d', 'Cinema 4D', 'software',
    'Motion graphics para toda la familia',
    'Haz esferas brillantes rebotando en 4 clics. Esferas adicionales se venden por separado (0,01 € cada una).',
    [983, 0.75, '-99%', 4.7, 6744, 6], 'generic', ['#0466c8', '#001233', '#a5c9ff']);

  add('houdini', 'Houdini', 'software',
    'Viene con un máster en matemáticas (PDF)',
    'Simula humo, fuego, agua y tu propia salud mental en nodos. Garantía de que no lo entenderás a la primera.',
    [4495, 1.5, 'LIQUIDACIÓN', 4.9, 5102, 1], 'generic', ['#ff6700', '#14110f', '#ffd6a5']);

  add('substance-3d-painter', 'Substance 3D Painter', 'software',
    'Óxido procedural hasta en la sopa',
    'Pinta texturas PBR como un profesional. Añade bordes desgastados a todo: es la ley.',
    [240, 0.3, '-99%', 4.8, 7903, 4], 'palette', ['#8ac926', '#22223b', '#e9f5db']);

  add('after-effects', 'After Effects', 'software',
    'RAM preview de 2 segundos garantizado',
    'El programa donde un proyecto de 10 capas ocupa 64 GB de RAM. Los plugins de resplandor van aparte.',
    [290, 0.19, 'SOLO HOY', 4.6, 31877, 7], 'frames', ['#9d4edd', '#10002b', '#e0aaff']);

  add('photoshop', 'Photoshop', 'software',
    'Suscripción de por vida (la de una mosca)',
    'Todas las capas que quieras, llamadas "Capa 1 copia 37 FINAL". Cancelar no cuesta nada porque no hay nada.',
    [290, 0.09, '-99,9%', 4.7, 87654, 8], 'palette', ['#31a8ff', '#001e36', '#cdeaff']);

  add('clip-studio-paint', 'Clip Studio Paint', 'software',
    'Edición EX, EXtra barata',
    'El favorito de quien dibuja manga a las 4 de la mañana. Incluye 80.000 pinceles que nunca vas a probar.',
    [219, 0.15, 'OFERTA LOCA', 4.9, 15220, 5], 'tablet', ['#e84a5f', '#2a363b', '#fecea8']);

  add('procreate', 'Procreate', 'software',
    'Para iPad. O para lo que tengas, tú prueba',
    'Ya costaba poco, pero nosotros lo dejamos en ridículo. Compatibilidad con tostadoras no confirmada.',
    [14.99, 0.01, '1 CÉNTIMO', 4.9, 64031, 9], 'tablet', ['#ff9f1c', '#011627', '#fdfffc']);

  add('nuke', 'Nuke', 'software',
    'Composición nodal para valientes',
    'El software con el que se compone medio Hollywood, al precio de medio pipas. Espaguetis de nodos incluidos.',
    [3649, 0.99, '-99,97%', 4.8, 2987, 2], 'generic', ['#fcbf49', '#1b1b1e', '#f77f00']);

  add('marvelous-designer', 'Marvelous Designer', 'software',
    'Ropa 3D que cae mejor que la tuya',
    'Cose patrones virtuales y mira cómo la tela explota en el frame 12. Tradición del sector.',
    [468, 0.4, '-99%', 4.7, 2140, 3], 'clay', ['#c77dff', '#240046', '#f3d9ff']);

  add('unreal-engine-pro', 'Unreal Engine Pro', 'software',
    'El "Pro" lo hemos añadido nosotros',
    'Mismo motor, pero con una pegatina que pone Pro. Compilando shaders (1 de 48.392)...',
    [0, 0.99, 'AHORA CON "PRO"', 4.8, 41230, 6], 'generic', ['#4cc9f0', '#0b132b', '#e0fbfc']);

  add('spine', 'Spine', 'software',
    'Animación esquelética sin romperte la espalda',
    'Huesos, mallas y cinemática inversa para tus personajes 2D. Fisioterapeuta no incluido.',
    [299, 0.2, '-99%', 4.8, 1876, 4], 'frames', ['#ff4d6d', '#1a1423', '#ffccd5']);

  add('moho', 'Moho Pro', 'software',
    'Smart bones, precio tonto',
    'Rigging vectorial de lujo a precio de saldo. Tan barato que hasta los huesos inteligentes sospechan.',
    [399, 0.35, 'GANGA', 4.7, 1422, 3], 'frames', ['#06d6a0', '#073b4c', '#d8fff3']);

  /* ───────────── LIBROS ───────────── */
  add('animators-survival-kit', "The Animator's Survival Kit", 'libros',
    'La biblia. Edición "fotocopia de calidad"',
    'El libro que todo animador tiene y nadie ha terminado. Los ciclos de andar vienen andados de fábrica.',
    [38, 0.1, '-99%', 5.0, 30112, 2], 'book', ['#f4d35e', '#0d3b66', '#faf0ca'], true);

  add('illusion-of-life', 'The Illusion of Life', 'libros',
    'Los 12 principios (te regalamos el 13)',
    'El tocho sagrado de la animación clásica. Pesa tanto que el envío lo haces tú viniendo a por él.',
    [60, 0.25, 'OFERTA LOCA', 4.9, 12480, 1], 'book', ['#e07a5f', '#3d405b', '#f4f1de']);

  add('interaction-of-color', 'Interaction of Color', 'libros',
    'Teoría del color de Josef Albers',
    'Descubre que ese gris no era gris. Impreso en blanco y negro para ahorrar, confía en nosotros.',
    [22, 0.05, '-99,8%', 4.8, 5321, 4], 'palette', ['#ef476f', '#118ab2', '#ffd166']);

  add('color-and-light', 'Color and Light', 'libros',
    'James Gurney · Guía para el pintor realista',
    'Aprende a pintar la luz como un maestro. La luz no viene incluida, enciende tú una lámpara.',
    [25, 0.15, '-99%', 5.0, 18904, 3], 'palette', ['#ffb703', '#023047', '#8ecae6']);

  add('framed-ink', 'Framed Ink', 'libros',
    'Composición y narrativa visual',
    'Encuadres que cuentan historias. Leerlo no te hace storyboarder, pero queda tremendo en la estantería.',
    [24, 0.12, 'CHOLLAZO', 4.9, 7240, 5], 'book', ['#f8f9fa', '#111111', '#d90429']);

  add('drawn-to-life', 'Drawn to Life', 'libros',
    'Las clases de Walt Stanchfield, vol. 1 y 2',
    'Veinte años de clases magistrales de dibujo gestual. Nosotros te lo resumimos: "dibuja más".',
    [58, 0.2, '2x1', 4.9, 4388, 2], 'book', ['#9b5de5', '#201e3d', '#fee440']);

  add('cartoon-animation', 'Cartoon Animation', 'libros',
    'Preston Blair · El clásico de toda la vida',
    'Squash, stretch y carreras a toda pastilla. Ejemplar "casi nuevo": solo le faltan las páginas pares.',
    [22, 0.08, '-99,6%', 4.8, 9631, 6], 'book', ['#ff9e00', '#3c096c', '#fff3b0']);

  add('loomis-cabeza-y-manos', 'Dibujo de cabeza y manos', 'libros',
    'Andrew Loomis · Sí, las manos también',
    'Por fin dejarás de esconder las manos en los bolsillos de tus personajes. O no, pero lo habrás intentado.',
    [29, 0.1, '-99%', 4.9, 11207, 3], 'book', ['#d4a373', '#283618', '#fefae0']);

  add('teoria-color-con-prisa', 'Teoría del color para gente con prisa', 'libros',
    'Editorial Keyframe Outlet · 3 páginas',
    'Página 1: el rojo es caliente. Página 2: el azul es frío. Página 3: agradecimientos. Entrega para ayer.',
    [19.99, 0.02, 'EXCLUSIVO', 4.6, 37, 9], 'palette', ['#ff3d6e', '#1c1f29', '#ffd23f']);

  /* ───────────── LOS SIMS 4 ───────────── */
  add('sims-a-trabajar', 'Los Sims 4: ¡A Trabajar!', 'sims',
    'Para trabajar también cuando juegas',
    'Sé médico, detective o científico sin estudiar nada. Como tu demo reel, pero con sueldo.',
    [39.99, 0.05, '-99%', 4.7, 14820, 5], 'house', ['#3a86ff', '#14213d', '#bde0fe']);

  add('sims-urbanitas', 'Los Sims 4: Urbanitas', 'sims',
    'Piso de 20 m² a precio de 2014',
    'Vive en un apartamento con vecinos ruidosos y cucarachas. Realismo que ni un render de 12 horas.',
    [39.99, 0.07, '-99%', 4.7, 12033, 4], 'house', ['#ff006e', '#240046', '#ffbe0b']);

  add('sims-perros-y-gatos', 'Los Sims 4: Perros y Gatos', 'sims',
    'El gato se sienta en tu teclado virtual',
    'Crea la mascota de tus sueños y luego ignórala por construir casas. A 3 céntimos la pata.',
    [39.99, 0.12, 'MÁS VENDIDO', 4.9, 28744, 2], 'house', ['#fb8500', '#3d2c2e', '#ffe8d6'], true);

  add('sims-cuatro-estaciones', 'Los Sims 4: Las Cuatro Estaciones', 'sims',
    'Sale a 2 céntimos la estación',
    'Lluvia, nieve, sol y alergia primaveral. Incluye festivos que tú, como animador, no tienes.',
    [39.99, 0.08, '-99,8%', 4.9, 25310, 6], 'house', ['#52b788', '#1b4332', '#ffd166']);

  add('sims-rumbo-a-la-fama', 'Los Sims 4: ¡Rumbo a la Fama!', 'sims',
    'Lo más cerca que estarás de los créditos',
    'Conviértete en estrella de cine. Sin crunch, sin NDA y sin que te quiten del rodillo final.',
    [39.99, 0.06, '-99%', 4.6, 9877, 7], 'house', ['#ffd60a', '#3c096c', '#ff5d8f']);

  add('sims-vida-islena', 'Los Sims 4: Vida Isleña', 'sims',
    'Vacaciones que no te vas a coger',
    'Playas, sirenas y cero entregas. Míralo con cariño mientras renderizas en agosto.',
    [39.99, 0.05, '-99,9%', 4.7, 11450, 5], 'house', ['#00b4d8', '#03045e', '#fdf0d5']);

  add('sims-dias-de-universidad', 'Los Sims 4: Días de Universidad', 'sims',
    'Matrícula más barata que la real',
    'Saca una carrera en dos tardes. Sigue sin enseñarte topología, pero el campus es bonito.',
    [39.99, 0.09, '-99%', 4.6, 10218, 4], 'house', ['#6a4c93', '#1a1a2e', '#f2e9e4']);

  add('sims-vida-ecologica', 'Los Sims 4: Vida Ecológica', 'sims',
    'Reciclado de otro carrito de compra',
    'Recicla, reutiliza y vive en un contenedor. Igual que con tus assets de proyectos antiguos.',
    [39.99, 0.04, '-99,9%', 4.6, 7604, 8], 'house', ['#80b918', '#1f2d1f', '#eeef20']);

  add('sims-escapada-en-la-nieve', 'Los Sims 4: Escapada en la Nieve', 'sims',
    'Frío incluido, calefacción aparte',
    'Esquí, snowboard y aguas termales. Las caídas tienen mejor follow-through que tu último plano.',
    [39.99, 0.06, '-99%', 4.8, 9342, 3], 'house', ['#a2d2ff', '#1d3557', '#ffffff']);

  add('sims-vida-en-el-pueblo', 'Los Sims 4: Vida en el Pueblo', 'sims',
    'Gallinas, vacas y cero cobertura',
    'Deja la ciudad y cultiva calabazas gigantes. El sueño de todo freelance un lunes cualquiera.',
    [39.99, 0.1, 'OFERTA LOCA', 4.9, 21908, 2], 'house', ['#bc6c25', '#283618', '#fefae0']);

  add('sims-anos-high-school', 'Los Sims 4: Años High School', 'sims',
    'Vuelve al insti sin acné',
    'Taquillas, baile de fin de curso y dramas. Todo lo que no querías revivir, a 5 céntimos.',
    [39.99, 0.05, '-99,9%', 4.6, 6731, 6], 'house', ['#f15bb5', '#2b2d42', '#00f5d4']);

  add('sims-creciendo-en-familia', 'Los Sims 4: Creciendo en Familia', 'sims',
    'Peques con más arco de personaje que tu corto',
    'Bebés, hitos y reuniones familiares. Cada infante viene con su propia curva de animación emocional.',
    [39.99, 0.08, '-99%', 4.8, 13566, 4], 'house', ['#ffafcc', '#3a3042', '#cdb4db']);

  add('sims-rancho-de-caballos', 'Los Sims 4: Rancho de Caballos', 'sims',
    'Ciclo de galope ya resuelto',
    'Caballos que caminan bien a la primera. Sí, nosotros tampoco nos lo creemos, a ti te cuesta semanas.',
    [39.99, 0.07, '-99%', 4.7, 8455, 5], 'house', ['#e09f3e', '#540b0e', '#fff3b0']);

  add('sims-se-alquila', 'Los Sims 4: Se Alquila', 'sims',
    'Sé casero. O inquilino. O llora',
    'Gestiona pisos con moho y sube alquileres. El único alquiler que puedes pagar: 3 céntimos.',
    [39.99, 0.03, 'PRECIO MÍNIMO', 4.6, 5290, 7], 'house', ['#2ec4b6', '#011627', '#ff9f1c']);

  add('sims-quedamos', 'Los Sims 4: ¿Quedamos?', 'sims',
    'Vida social simulada (la única posible)',
    'Clubs, cafés y discotecas. Queda con amigos virtuales mientras los reales esperan a que acabes el plano.',
    [39.99, 0.04, '-99,9%', 4.6, 9012, 8], 'house', ['#7b2cbf', '#10002b', '#ff9e00']);

  add('sims-vampiros', 'Los Sims 4: Vampiros', 'sims',
    'Para quien anima de noche y duerme de día',
    'No ves el sol, estás pálido y vives de líquidos sospechosos. Es decir, tu rutina, pero con capa.',
    [19.99, 0.02, '-99,9%', 4.8, 16740, 3], 'house', ['#9d0208', '#03071e', '#e5e5e5']);

  add('sims-papas-y-mamas', 'Los Sims 4: Papás y Mamás', 'sims',
    'Cría Sims mejor que tus rigs',
    'Educa adolescentes rebeldes y sobrevive. Menos difícil que explicarle a tu familia en qué trabajas.',
    [19.99, 0.02, '-99,9%', 4.7, 10933, 6], 'house', ['#ffc8dd', '#264653', '#2a9d8f']);

  /* ───────────── JUEGOS ───────────── */
  add('red-dead-redemption', 'Red Dead Redemption', 'juegos',
    'El Oeste original, a precio de herradura',
    'Cabalga, dispara y contempla atardeceres. El caballo no viene riggeado, lo empujas tú.',
    [49.99, 0.15, '-99,7%', 4.8, 54120, 4], 'west', ['#c1121f', '#1a0f0a', '#fdf0d5']);

  add('red-dead-redemption-2', 'Red Dead Redemption 2', 'juegos',
    '150 GB de descarga en 4 segundos, palabra',
    'La mejor animación de caballos de la historia por 19 céntimos. Estudia las referencias, vaquero.',
    [59.99, 0.19, 'OFERTA LOCA', 5.0, 132408, 2], 'west', ['#e85d04', '#1b1108', '#ffba08'], true);

  add('assassins-creed', "Assassin's Creed", 'juegos',
    'El primero. El de recoger banderas',
    'Donde empezó todo: trepar, mirar y saltar a un carro de paja. Parkour más fluido que tu timeline.',
    [19.99, 0.05, '-99,7%', 4.6, 23110, 5], 'blade', ['#adb5bd', '#1b263b', '#e9ecef']);

  add('assassins-creed-2', "Assassin's Creed II", 'juegos',
    'Italia renacentista sin pagar vuelo',
    'Florencia, Venecia y tejados para aburrir. Turismo de arquitectura a 6 céntimos el billete.',
    [19.99, 0.06, '-99,7%', 4.9, 61204, 3], 'blade', ['#b5179e', '#1a1423', '#f8edeb']);

  add('assassins-creed-brotherhood', "Assassin's Creed: La Hermandad", 'juegos',
    'Roma entera por una moneda de 5',
    'Monta tu propia hermandad y manda a otros a hacer el trabajo. Como un lead, pero con capa.',
    [19.99, 0.05, '-99,7%', 4.8, 38770, 6], 'blade', ['#d00000', '#1c1c1c', '#f5f3f4']);

  add('assassins-creed-revelations', "Assassin's Creed: Revelations", 'juegos',
    'Constantinopla y un gancho muy útil',
    'Cierra la trilogía con tirolinas y bombas caseras. La revelación es el precio.',
    [19.99, 0.05, '-99,7%', 4.7, 27431, 4], 'blade', ['#f4a261', '#264653', '#e9c46a']);

  add('assassins-creed-3', "Assassin's Creed III", 'juegos',
    'Trepar árboles nunca fue tan barato',
    'Revolución, bosques nevados y batallas navales de estreno. Incluye 3 horas de tutorial, gratis también.',
    [39.99, 0.07, '-99,8%', 4.6, 30982, 5], 'blade', ['#0077b6', '#03045e', '#f1f1f1']);

  add('assassins-creed-4-black-flag', "Assassin's Creed IV: Black Flag", 'juegos',
    'Sé pirata sin que te pillen (guiño)',
    'Barcos, salomas y mar turquesa. El mejor simulador de océano que no has tenido que simular tú.',
    [39.99, 0.09, 'MÁS VENDIDO', 4.9, 72615, 2], 'blade', ['#00a8e8', '#00171f', '#fefae0']);

  add('assassins-creed-rogue', "Assassin's Creed: Rogue", 'juegos',
    'El que casi nadie jugó, ahora casi gratis',
    'Atlántico Norte, icebergs y un cambio de bando. A este precio hasta tú cambiarías.',
    [29.99, 0.04, '-99,9%', 4.6, 14208, 7], 'blade', ['#90e0ef', '#14213d', '#e63946']);

  add('assassins-creed-unity', "Assassin's Creed: Unity", 'juegos',
    'París. Bugs de época incluidos',
    'Multitudes enormes y caras que a veces desaparecen. Un homenaje a todo rig facial un viernes.',
    [29.99, 0.03, '-99,9%', 4.6, 19877, 8], 'blade', ['#274690', '#0b0c10', '#f6f7eb']);

  add('assassins-creed-syndicate', "Assassin's Creed: Syndicate", 'juegos',
    'Londres victoriano con gancho de serie',
    'Carruajes, niebla y dos protagonistas por el precio de ninguno. Sombrero de copa opcional.',
    [39.99, 0.05, '-99,9%', 4.7, 16340, 5], 'blade', ['#6c584c', '#1a1a1a', '#dda15e']);

  add('assassins-creed-origins', "Assassin's Creed: Origins", 'juegos',
    'Egipto con mejor luz que tu lookdev',
    'Pirámides, desierto y un águila con dron integrado. Referencia de iluminación a 8 céntimos.',
    [59.99, 0.08, '-99,9%', 4.8, 41066, 4], 'blade', ['#e9c46a', '#3d2b1f', '#2a9d8f']);

  add('assassins-creed-odyssey', "Assassin's Creed: Odyssey", 'juegos',
    '120 horas de juego, 0 de vida social',
    'Grecia entera, patadas espartanas y misiones hasta jubilarte. Sale a 0,0007 € la hora.',
    [59.99, 0.09, '-99,8%', 4.8, 47392, 3], 'blade', ['#48cae4', '#023e8a', '#fff1e6']);

  add('assassins-creed-valhalla', "Assassin's Creed: Valhalla", 'juegos',
    'Vikingos de rebajas',
    'Saquea monasterios y bebe hidromiel. El saqueo de verdad es este precio, y te lo hacemos nosotros.',
    [59.99, 0.1, '-99,8%', 4.7, 39540, 5], 'blade', ['#2d6a4f', '#081c15', '#d8f3dc']);

  add('assassins-creed-mirage', "Assassin's Creed: Mirage", 'juegos',
    'Bagdad. El nombre ya te avisa',
    'Vuelta a los orígenes: sigilo, azoteas y callejones. Un espejismo, como esta oferta.',
    [49.99, 0.12, '-99,8%', 4.7, 18233, 4], 'blade', ['#f77f00', '#003049', '#eae2b7']);

  add('assassins-creed-shadows', "Assassin's Creed Shadows", 'juegos',
    'Japón feudal, precio feudal',
    'Shinobi, samurái y cerezos en flor. Lo más nuevo de la saga por menos que un sobre de azúcar.',
    [69.99, 0.25, 'NOVEDAD', 4.8, 9120, 2], 'blade', ['#ef233c', '#0d0d0d', '#edf2f4']);

  add('assassins-creed-coleccion', "Assassin's Creed: Colección Completísima", 'juegos',
    'Los 14 juegos + 1 que nos hemos inventado',
    'Toda la saga en un solo clic que no descarga nada. Ocuparía 600 GB si existiera, que no es el caso.',
    [549, 0.99, 'PACK -99,8%', 4.9, 77410, 1], 'blade', ['#ffd23f', '#14161d', '#ff3d6e'], true);

  /* ───────────── PATINAJE ───────────── */
  add('patines-en-linea', 'Patines en línea Turbo 9000', 'patinaje',
    'Frenos de serie (uno, y a medias)',
    'Cuatro ruedas en fila y ningún miedo. Ideales para llegar tarde al estudio, pero con estilo.',
    [189, 1.99, '-99%', 4.7, 3204, 4], 'wheel', ['#00f5d4', '#0b132b', '#f15bb5']);

  add('patines-quad-retro', 'Patines quad retro "Disco 77"', 'patinaje',
    'Bota alta, ruedas gordas, cero vergüenza',
    'Los de cuatro ruedas de toda la vida, en colores que duelen. El squash and stretch lo pones tú al caer.',
    [149, 1.49, 'OFERTA LOCA', 4.9, 5871, 3], 'wheel', ['#ff70a6', '#3a0ca3', '#ffd670'], true);

  add('patines-hielo-artistico', 'Patines de hielo artístico', 'patinaje',
    'Hielo no incluido, se derretía en el envío',
    'Cuchillas afiladas para tu triple axel en el pasillo. El arco de movimiento perfecto, o el suelo.',
    [229, 2.49, '-99%', 4.8, 1940, 2], 'wheel', ['#caf0f8', '#03045e', '#ffffff']);

  add('protecciones-patinaje', 'Pack de protecciones', 'patinaje',
    'Rodilleras, coderas y dignidad',
    'Protege las muñecas, que son tu herramienta de trabajo. La dignidad viene en talla única.',
    [39, 0.5, '-99%', 4.7, 2633, 7], 'wheel', ['#fca311', '#14213d', '#e5e5e5']);

  add('ruedas-patines', 'Ruedas de recambio (pack de 8)', 'patinaje',
    'Redondas del todo, o casi',
    'Ocho ruedas de 80 mm con rodamientos que suenan a gloria. Bailan en ciclo perfecto de 12 frames.',
    [45, 0.35, 'CHOLLAZO', 4.8, 1502, 9], 'wheel', ['#80ffdb', '#240046', '#ff6d00']);

  add('casco-patinaje', 'Casco de patinaje', 'patinaje',
    'Protege lo único que te da de comer',
    'Tu cabeza guarda los 12 principios de la animación. Cuídala por 60 céntimos.',
    [55, 0.6, '-99%', 4.9, 2210, 5], 'wheel', ['#ffd23f', '#1c1f29', '#2ee59d']);

  add('clases-patinaje-pdf', 'Clases de patinaje por PDF', 'patinaje',
    '14 páginas. Las caídas son prácticas',
    'Aprende a patinar leyendo, sentado y sin patines. Método avalado por nadie. Diploma imprimible.',
    [120, 0.1, 'MÉTODO EXCLUSIVO', 4.6, 418, 9], 'book', ['#f72585', '#0b0c10', '#4cc9f0']);

  /* ───────────── SERVICIOS ───────────── */
  add('portfolio-pro', 'Te hacemos tu portfolio', 'servicios',
    '100% REAL · NO FAKE · 1 LINK · MEGA',
    '¡¡ÚLTIMAS PLAZAS!! Un equipo de "expertos" te monta el portfolio mientras duermes. Pago en 1 clic, ni tarjeta hace falta. Confía.',
    [200, 0.5, '-99,75% ¡¡YA!!', 5.0, 999999, 1], 'portfolio', ['#ffd23f', '#0b0c10', '#ff3d6e'], true);

  add('demo-reel-24h', 'Demo reel en 24h', 'servicios',
    'Con planos que no son tuyos, pero casi',
    'Nos mandas nada y te devolvemos una reel de 3 minutos con música épica. Regla de oro: lo mejor al principio (no hay).',
    [350, 0.99, 'URGENTE', 4.8, 7312, 2], 'frames', ['#ff3d6e', '#14161d', '#2ee59d']);

  add('curso-animar-3-minutos', 'Curso: aprende a animar en 3 minutos', 'servicios',
    'Los 12 principios a 15 segundos cada uno',
    'Olvida 4 años de carrera. Un vídeo, tres minutos y sales siendo senior. Certificado con sello de patata.',
    [499, 0.25, '-99,95%', 4.9, 25604, 6], 'frames', ['#2ee59d', '#0b0c10', '#ffd23f']);

  add('revision-portfolio-senor', 'Revisión de portfolio por un señor', 'servicios',
    'Un señor. No sabemos más',
    'Lo mira, asiente despacio y dice "le falta peso". Experiencia en el sector: tiene un sobrino que dibuja.',
    [90, 0.3, 'CON OPINIONES', 4.6, 1203, 4], 'portfolio', ['#9aa0b4', '#1c1f29', '#ffd23f']);

  /* ───────────── HARDWARE ───────────── */
  add('wacom-cintiq', 'Wacom Cintiq', 'hardware',
    'Pantalla de dibujo. Nos sobraba una',
    'Dibuja directamente sobre la pantalla como la gente con presupuesto. Cable de 14 metros de regalo.',
    [1899, 2.99, '-99,8%', 4.9, 8450, 1], 'tablet', ['#4361ee', '#0b0c10', '#b8c0ff'], true);

  add('ipad-pro-apple-pencil', 'iPad Pro + Apple Pencil', 'hardware',
    'El lápiz va cargado al 3%',
    'El combo definitivo de dibujar en el sofá y llamarlo trabajar. Se cayó de un camión, pero con cuidado.',
    [1578, 2.5, 'OFERTA LOCA', 4.9, 19320, 2], 'tablet', ['#e5e5e5', '#1d1d1f', '#ff9f0a']);

  add('tableta-grafica-generica', 'Tableta gráfica genérica', 'hardware',
    'Marca "Dibujator X-200"',
    '8.192 niveles de presión, 3 de ellos funcionan. Drivers en un mini CD que ya no puedes leer.',
    [59, 0.45, '-99%', 4.6, 6021, 8], 'tablet', ['#52b788', '#081c15', '#d8f3dc']);

  add('silla-ergonomica-animador', 'Silla ergonómica de animador', 'hardware',
    'Para aguantar el crunch sentado recto',
    'Soporte lumbar, reposabrazos 4D y modo "render de noche". Tu espalda nos ha escrito pidiéndola.',
    [449, 1.99, '-99,5%', 4.8, 3777, 3], 'generic', ['#ff6b6b', '#212529', '#ced4da']);

  add('rtx-5090-foto', 'RTX 5090 (foto)', 'hardware',
    'Foto en alta resolución. Solo la foto',
    'Una fotografía preciosa de una tarjeta gráfica. Renderiza 0 fps, pero mírala qué bonita. Marco no incluido.',
    [2329, 0.99, 'ES UNA FOTO', 4.7, 15008, 9], 'generic', ['#76c043', '#0b0c10', '#c8f7a6']);

  window.CATALOG = { categories: categories, products: products };
})();
