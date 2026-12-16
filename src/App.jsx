import React, { useState, useEffect, useRef } from 'react';
import {
  Skull,
  Users,
  MapPin,
  Smartphone,
  Lock,
  Unlock,
  FileText,
  Clock,
  ShieldAlert,
  Volume2,
  VolumeX,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Award,
  Search,
  MessageSquare,
  Image as ImageIcon,
  StickyNote,
  Voicemail,
  Sparkles,
  BookOpen,
  Compass,
  Flame,
  Snowflake,
  Moon,
  Share2,
  RotateCcw,
  UserCheck,
  Fingerprint,
  Scale,
  Info,
  Play,
  Pause,
} from 'lucide-react';

// ============================================================================
// MOTOR DE AUDIO AMBIENTAL (WEB AUDIO API - SIN DEPENDENCIAS EXTERNAS)
// ============================================================================
class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.nodes = [];
    this.interval = null;
  }

  start(theme = 'noir') {
    if (this.isPlaying) this.stop();
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.isPlaying = true;

      // Dron grave atmosférico (tensión constante sutil)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(
        theme === 'snow' ? 65.41 : 55.0,
        this.ctx.currentTime
      ); // C2 o A1
      osc2.frequency.setValueAtTime(
        theme === 'snow' ? 98.0 : 82.41,
        this.ctx.currentTime
      ); // G2 o E2

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(180, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 2.5);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      this.nodes.push(osc1, osc2, gain, filter);

      // Pulso sutil de reloj / latido cada 2.2 segundos
      this.interval = setInterval(() => {
        if (!this.isPlaying || !this.ctx) return;
        const now = this.ctx.currentTime;
        const tickOsc = this.ctx.createOscillator();
        const tickGain = this.ctx.createGain();
        tickOsc.type = 'sine';
        tickOsc.frequency.setValueAtTime(theme === 'heartbeat' ? 75 : 420, now);
        tickOsc.frequency.exponentialRampToValueAtTime(40, now + 0.08);

        tickGain.gain.setValueAtTime(0.025, now);
        tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

        tickOsc.connect(tickGain);
        tickGain.connect(this.ctx.destination);
        tickOsc.start(now);
        tickOsc.stop(now + 0.1);
      }, 2200);
    } catch (e) {
      console.warn('Web Audio no disponible:', e);
    }
  }

  playTone(freq = 520, duration = 0.15) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = this.ctx || new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + duration
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  }

  stop() {
    this.isPlaying = false;
    if (this.interval) clearInterval(this.interval);
    this.nodes.forEach((n) => {
      try {
        if (n.stop) n.stop();
        if (n.disconnect) n.disconnect();
      } catch (e) {}
    });
    this.nodes = [];
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (e) {}
      this.ctx = null;
    }
  }
}

const audioEngine = new AmbientAudioEngine();

// ============================================================================
// BASE DE DATOS DE LOS 4 CASOS COMPLETOS (LÓGICA CERRADA Y SIN CABOS SUELTOS)
// ============================================================================
const CASES_DATA = [
  // --------------------------------------------------------------------------
  // CASO 01: LA HERENCIA DEL PAZO (RÍAS BAIXAS)
  // --------------------------------------------------------------------------
  {
    id: 'pazo',
    number: 'CASO 01',
    title: 'La herencia del Pazo',
    subtitle: 'Un pazo gallego, una queimada y un solo muerto',
    location: 'Cambados, Rías Baixas',
    duration: '3 horas',
    actsLabel: '4 actos · 3 h',
    difficulty: 'Media',
    themeColor: '#d4af37',
    audioTheme: 'noir',
    pin: '1894',
    pinHint:
      'Revisa el año de fundación grabado en la etiqueta de la botella de Albariño Reserva o el escudo de la bodega en el Acto I.',
    prologue: `Viernes, 23 de octubre. La lluvia golpea los ventanales de piedra del Pazo de Santa Cruz, propiedad de Don Aurelio Souto (74 años), patriarca del imperio vitivinícola Bodegas Souto. Don Aurelio ha reunido a cinco personas clave de su círculo íntimo para anunciar una decisión irrevocable: el lunes firmará un nuevo testamento vendiendo el pazo y las bodegas a un fondo extranjero, dejando a todos sin herencia. Tras la cena, a las 23:15, el propio Don Aurelio prepara la tradicional queimada en el salón principal. Todos beben del mismo cazo de barro. A las 23:32, Don Aurelio se desploma fulminado frente a la chimenea. Nadie más presenta síntomas.`,
    characters: [
      {
        id: 'c1_1',
        name: 'Clara Souto',
        role: 'Hija mayor y Directora Financiera',
        age: 44,
        wardrobe: 'Blazer oscuro elegante, pañuelo de seda y copa de vino.',
        publicBio:
          'Lleva 15 años gestionando las cuentas de la bodega. Su padre la acusaba de frenar la expansión internacional.',
        alibi:
          'De 23:05 a 23:14 estuve en el despacho revisando los contratos de venta antes de bajar al salón para el conjuro de la queimada. A las 23:15 estaba junto a la chimenea.',
        secret:
          'Desviaste 180.000 € de la bodega en agosto para cubrir las deudas de juego de tu marido, pero tu padre aún NO lo sabía (iba a descubrirlo el lunes con la auditoría). Por eso querías frenar la venta, pero NO lo mataste.',
        knowsAboutOthers: [
          'Viste a Mateo (el enólogo) salir apresuradamente del invernadero a las 22:50 guardándose unos guantes de látex en el bolsillo.',
          'Sabes que Sofía (la segunda esposa) estuvo llamando a un abogado de divorcios toda la tarde.',
        ],
        objectives: {
          act1: 'Oculta el desfalco financiero y averigua quién tenía acceso al bar de licores.',
          act2: 'Explica por qué había transferencias sin justificar en tu ordenador sin admitir el desfalco.',
          act3: 'Demuestra cómo el veneno llegó solo a la taza de tu padre si todos bebieron de la misma olla.',
        },
      },
      {
        id: 'c1_2',
        name: 'Mateo Bermúdez',
        role: 'Enólogo Jefe de Bodegas Souto',
        age: 39,
        wardrobe:
          'Camisa de cuadros bajo jersey de punto fino, aspecto de campo.',
        publicBio:
          'Ahijado profesional de Don Aurelio. Creador del Albariño premiado de la casa.',
        alibi:
          'A las 22:50 fui al invernadero a revisar unas cepas experimentales. A las 23:02 bajé a la bodega subterránea a subir dos botellas de orujo blanco para la queimada y las dejé en la barra a las 23:10.',
        secret:
          'Cultivas en secreto en el invernadero plantas de Acónito ("Matalobos") para elaborar un pesticida ecológico experimental para las viñas. Además, tienes un romance secreto con Sofía, la joven esposa de Don Aurelio.',
        knowsAboutOthers: [
          'Cuando subiste de la bodega a las 23:10, viste a Javier (el médico) solo junto a la bandeja de las tazas de barro de la queimada.',
          'Escuchaste a Don Aurelio discutir a gritos con Rodrigo (el abogado) sobre un documento falsificado hace 20 años.',
        ],
        objectives: {
          act1: 'Niega cualquier relación con plantas tóxicas si alguien menciona el invernadero.',
          act2: 'Oculta tu romance con Sofía ante todos.',
          act3: 'Aclara que el Acónito tarda 45 minutos en hacer efecto, mientras que Don Aurelio murió en 15 minutos.',
        },
      },
      {
        id: 'c1_3',
        name: 'Dr. Javier Valdés',
        role: 'Médico personal y amigo de la familia',
        age: 58,
        wardrobe: 'Traje de tweed o americana con gafas de lectura.',
        publicBio:
          'Médico internista en Pontevedra y compañero de caza de Don Aurelio desde hace 30 años.',
        alibi:
          'Tras la cena (22:45) salí al porche a fumar un puro. Entré al salón a las 23:08, me acerqué a la mesa de las tazas para elegir una sin grietas y esperé a que Aurelio sirviera.',
        secret:
          'Hace seis meses cometiste una negligencia médica grave en una clínica privada; Don Aurelio pagó 90.000 € de silencio a la familia afectada y guardaba los recibos en su caja fuerte para tenerte bajo su control.',
        knowsAboutOthers: [
          'Como médico, sabes que los síntomas de Aurelio (parálisis fulminante y olor a almendras amargas) son de Cianuro Potásico, NO de ninguna planta.',
          'Viste a Berta (el ama de llaves) limpiar con lejía un paño en la cocina a las 23:20, antes incluso de que Aurelio muriera.',
        ],
        objectives: {
          act1: 'Aporta los datos médicos iniciales sin revelar que reconociste el cianuro al instante.',
          act2: 'Justifica por qué estabas junto a las tazas a las 23:08.',
          act3: 'Ayuda a reconstruir el momento exacto de la ingestión.',
        },
      },
      {
        id: 'c1_4',
        name: 'Sofía Méndez',
        role: 'Segunda esposa de Don Aurelio',
        age: 34,
        wardrobe: 'Vestido negro sofisticado, joyas discretas, labios rojos.',
        publicBio:
          'Ex-galerista de arte casada con Don Aurelio hace 4 años tras enviudar él.',
        alibi:
          'De 22:50 a 23:12 estuve en mi dormitorio del piso superior retocándome y hablando por teléfono con mi hermana en Madrid. Bajé justo cuando empezaba el conjuro.',
        secret:
          'Estabas planeando pedir el divorcio el lunes y tenías una aventura con Mateo, el enólogo. Sin embargo, Don Aurelio te había prometido dejarte en usufructo la casa de Madrid si no te divorciabas antes de fin de año.',
        knowsAboutOthers: [
          'Desde la escalera a las 23:12 viste a Clara salir del despacho de Aurelio con cara de pánico guardando un sobre amarillo.',
          'Sabes que Berta, el ama de llaves, odiaba a Don Aurelio porque él se negó a pagar el tratamiento médico de su hermano.',
        ],
        objectives: {
          act1: 'Mantén la imagen de esposa doliente y discreta.',
          act2: 'Explica los mensajes cariñosos de tu móvil sin delatar a Mateo.',
          act3: 'Desenmascara quién manipuló la taza específica de tu marido.',
        },
      },
      {
        id: 'c1_5',
        name: 'Rodrigo Santamaría',
        role: 'Abogado y albacea testamentario',
        age: 51,
        wardrobe: 'Traje oscuro, corbata burdeos, reloj clásico.',
        publicBio:
          'Notario y asesor legal de la familia Souto desde hace dos décadas.',
        alibi:
          'A las 22:55 fui al baño de cortesía del pasillo oeste y luego salí al jardín lateral para tener cobertura y enviar un correo urgente de mi bufete. Volví al salón a las 23:14.',
        secret:
          'Eres el verdadero culpable, pero debes ocultarlo con inteligencia. Don Aurelio descubrió ayer que en 2006 falsificaste la firma de su difunto padre para quedarte con tres parcelas de viñedo que luego vendiste por 600.000 €. Iba a denunciarte al Colegio de Abogados el lunes. A las 23:06 entraste al salón vacío, impregnaste el borde interior de la taza de barro marcada con la inicial "A" (la única que usaba Don Aurelio) con cianuro líquido que obtuviste de un taller de joyería del que eres socio, y luego saliste al jardín.',
        knowsAboutOthers: [
          'Sabes que Clara tiene un agujero contable en la empresa porque revisaste los libros para la venta.',
          'Viste a Berta entrar al despacho de Aurelio con la bandeja del café a las 22:30.',
        ],
        objectives: {
          act1: 'Desvía la atención hacia Mateo (el enólogo) y las plantas tóxicas de su invernadero.',
          act2: 'Usa el secreto financiero de Clara para que todos sospechen de la hija.',
          act3: 'Intenta convencer a todos de que el veneno estaba en el orujo y no en la taza.',
        },
      },
      {
        id: 'c1_6',
        name: 'Berta Lema',
        role: 'Ama de llaves del Pazo',
        age: 62,
        wardrobe:
          'Ropa sobria oscura, delantal o rebeca de punto, llaves antiguas.',
        publicBio:
          'Lleva 35 años sirviendo en el Pazo. Conoce cada pasadizo y costumbre de la casa.',
        alibi:
          'De 22:45 a 23:10 estuve en la cocina fregando los platos de la cena y preparando las 6 tazas de barro de la queimada en una bandeja. A las 23:05 dejé la bandeja en el salón y volví a la cocina a por el azúcar.',
        secret:
          'El año pasado robaste dos botellas de Albariño histórico de 1978 de la bodega privada (valoradas en 4.000 €) y las vendiste a un coleccionista para pagar la operación de cadera de tu hermano. Don Aurelio se dio cuenta hace dos días, pero sorprendentemente te dijo hoy que te perdonaba.',
        knowsAboutOthers: [
          'Tú colocaste las 6 tazas en la bandeja a las 23:05: la taza con el asa tallada con una "A" era EXCLUSIVAMENTE la de Don Aurelio. Nadie más la usaba nunca.',
          'A las 23:07, al asomarte desde el office, viste a Rodrigo (el abogado) inclinarse sobre la bandeja de las tazas antes de salir al jardín.',
        ],
        objectives: {
          act1: 'Oculta el robo de las botellas antiguas de la bodega.',
          act2: 'Revela poco a poco la costumbre sagrada de Don Aurelio con su taza personal.',
          act3: 'Conecta lo que viste a las 23:07 con las pruebas forenses.',
        },
      },
    ],
    crimeSceneRooms: [
      {
        id: 'salon',
        name: 'Salón de la Chimenea',
        clueTitle: 'La olla y las 6 tazas de barro',
        detail:
          'La olla de barro de la queimada aún contiene restos de aguardiente quemado. Se analizaron las 6 tazas: 5 están limpias, pero la taza con el asa marcada con la letra "A" presenta un residuo cristalino blanquecino en el borde superior.',
      },
      {
        id: 'despacho',
        name: 'Despacho del Patriarca',
        clueTitle: 'Borrador del Testamento y Caja Fuerte',
        detail:
          'Sobre la mesa hay una carpeta roja titulada "AUDITORÍA Y DENUNCIA COLEGIO DE ABOGADOS - LUNES 26". La caja fuerte está cerrada con llave, pero en la papelera hay una carta rasgada dirigida al Decano del Colegio de Abogados de Pontevedra.',
      },
      {
        id: 'invernadero',
        name: 'Invernadero Botánico',
        clueTitle: 'Macetas de Acónito y Guantes',
        detail:
          'En la mesa de cultivo de Mateo hay tres macetas etiquetadas "Aconitum napellus (Matalobos)" y un cuaderno de notas: "Tasa de absorción lenta: inicio de síntomas tras 45-60 min de ingesta".',
      },
      {
        id: 'bodega',
        name: 'Bodega Subterránea',
        clueTitle: 'Barricas de 1894 y Orujo',
        detail:
          'En la piedra angular de la bodega figura la inscripción: "BODEGAS SOUTO · FUNDADA EN 1894". La garrafa de aguardiente usada en la queimada está intacta y libre de tóxicos.',
      },
      {
        id: 'cocina',
        name: 'Cocina y Office',
        clueTitle: 'Registro de servicio',
        detail:
          'La bandeja de la queimada salió de la cocina a las 23:05 con las 6 tazas boca abajo. Solo Don Aurelio daba la vuelta a su taza marcada con la "A" antes de servirse.',
      },
    ],
    act1Clues: [
      {
        id: 'p1_1',
        type: 'Informe Forense Preliminar',
        title: 'Hora y causa inicial del fallecimiento',
        content:
          'Hora de la muerte: 23:32. Don Aurelio bebió el primer sorbo de queimada a las 23:17. A las 23:29 sufrió espasmos violentos, olor característico a almendras amargas en el aliento y parada cardiorrespiratoria en menos de 3 minutos. El líquido de la olla común NO contiene veneno.',
      },
      {
        id: 'p1_2',
        type: 'Objeto de la Escena',
        title: 'Etiqueta conmemorativa Bodegas Souto',
        content:
          'En la mesa del salón reposa una botella de edición especial con el sello grabado en oro: "Bodegas Souto — Tradición desde 1894". Don Aurelio usaba ese mismo año como clave en todos sus dispositivos.',
      },
      {
        id: 'p1_3',
        type: 'Registro de Seguridad',
        title: 'Sensor de puertas del Pazo',
        content:
          '22:46 Puerta Porche (Javier) · 22:50 Puerta Invernadero (Mateo) · 23:05 Puerta Cocina-Salón (Berta) · 23:06 Pasillo Oeste-Salón (Rodrigo) · 23:08 Puerta Porche-Salón (Javier) · 23:12 Escalera Principal (Sofía) · 23:14 Despacho-Salón (Clara).',
      },
      {
        id: 'p1_4',
        type: 'Documento',
        title: 'Nota manuscrita en la agenda de Aurelio',
        content:
          '"Lunes 9:00h: Cita con el Decano en Pontevedra. Se acabó encubrir firmas falsas de hace veinte años. Que devuelva hasta el último céntimo de las parcelas de O Salnés."',
      },
    ],
    victimPhone: {
      owner: 'Don Aurelio Souto',
      wallpaperText: 'Bodegas Souto · 1894',
      chats: [
        {
          sender: 'Rodrigo (Abogado)',
          time: '21:40',
          messages: [
            {
              from: 'victim',
              text: 'Rodrigo, he encontrado las escrituras originales de 2006 en el archivo de mi padre. La firma es falsa.',
              time: '21:35',
            },
            {
              from: 'other',
              text: 'Aurelio, por favor, no hagas una locura. Podemos arreglarlo antes de que lo presentes el lunes.',
              time: '21:38',
            },
            {
              from: 'victim',
              text: 'El lunes a las 9 estaré en el Colegio de Abogados. Disfruta de la cena.',
              time: '21:40',
            },
          ],
        },
        {
          sender: 'Berta (Ama de llaves)',
          time: '19:15',
          messages: [
            {
              from: 'victim',
              text: 'Berta, sé lo de las botellas de 1978. No te preocupes, sé que fue por tu hermano. Queda entre nosotros.',
              time: '19:10',
            },
            {
              from: 'other',
              text: 'Gracias señor Aurelio, Dios se lo pague. Esta noche le preparo su taza especial para la queimada.',
              time: '19:15',
            },
          ],
        },
        {
          sender: 'Clara (Hija)',
          time: '20:05',
          messages: [
            {
              from: 'other',
              text: 'Papá, dame hasta el miércoles antes de entregar la contabilidad al fondo comprador.',
              time: '20:02',
            },
            {
              from: 'victim',
              text: 'El lunes firmo, Clara. Si hay algo raro en los números lo sabré entonces.',
              time: '20:05',
            },
          ],
        },
      ],
      photos: [
        {
          title: 'Escritura 2006 escaneada',
          caption:
            'Foto tomada a las 18:30 de una escritura de compraventa de viñedos con una firma rodeada en rojo y el sello de la notaría de Rodrigo Santamaría.',
        },
        {
          title: 'Taza de barro marcada con "A"',
          caption:
            'Foto de la taza artesanal que solo usaba Don Aurelio en las queimadas familiares.',
        },
      ],
      notes: [
        {
          title: 'Para el lunes',
          content:
            '1. Denunciar a Rodrigo Santamaría.\n2. Revisar por qué falta liquidez en la cuenta B de Clara.\n3. Cambiar el testamento: dejar el Pazo a una fundación enológica y la casa de Madrid a Sofía.',
        },
      ],
      voicemail: {
        from: 'Laboratorio Agrícola Pontevedra',
        duration: '0:24',
        transcript:
          '"Don Aurelio, soy el perito. Confirmado: la firma de su padre en la cesión de parcelas de 2006 a favor de la sociedad pantalla de Rodrigo Santamaría es una falsificación burda. Tiene usted el caso ganado."',
      },
    },
    act2Clues: [
      {
        id: 'p2_1',
        type: 'Análisis Toxicológico',
        title: 'Resultado del residuo de la taza "A"',
        content:
          'El polvo hallado en el borde de la taza "A" es Cianuro de Potasio puro (sal utilizada en galvanoplastia y talleres de joyería). Actúa en 10-15 minutos por contacto mucoso/ingestión. Descarta totalmente el Acónito de Mateo (que requiere 45-60 min).',
      },
      {
        id: 'p2_2',
        type: 'Registro Mercantil',
        title: 'Participaciones societarias de Rodrigo Santamaría',
        content:
          'El abogado Rodrigo Santamaría figura como administrador único de "Orfebrería Atlántica S.L.", un taller de joyería industrial en Vigo con licencia para adquirir cianuro potásico para baños de plata.',
      },
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: Hallazgo en el jardín lateral del Pazo',
      description:
        'La Guardia Civil ha encontrado entre los setos del jardín lateral (donde Rodrigo afirmó salir a hacer una llamada a las 23:08) un pequeño vial de cristal vacío con restos de cianuro potásico y un guante de nitrilo derecho con huellas parciales.',
    },
    timelineEvents: [
      {
        id: 't1',
        time: '21:40',
        label:
          'Aurelio confirma por WhatsApp que denunciará el lunes la firma falsa de 2006.',
      },
      {
        id: 't2',
        time: '23:05',
        label:
          'Berta deja la bandeja con las 6 tazas limpias en el salón y vuelve a la cocina.',
      },
      {
        id: 't3',
        time: '23:06',
        label:
          'El culpable entra solo al salón e impregna el borde de la taza personal "A" con cianuro.',
      },
      {
        id: 't4',
        time: '23:08',
        label:
          'El culpable sale al jardín lateral para deshacerse del vial entre los setos.',
      },
      {
        id: 't5',
        time: '23:17',
        label:
          'Don Aurelio bebe de su taza "A"; los demás beben de sus tazas limpias.',
      },
    ],
    solution: {
      culpritId: 'c1_5',
      culpritName: 'Rodrigo Santamaría (El Abogado)',
      weapon:
        'Cianuro de Potasio impregnado en el borde de la taza personal "A"',
      motive:
        'Evitar que Don Aurelio lo denunciara el lunes por falsificar la firma de su padre en 2006 para robarle tres parcelas de viñedo.',
      fullExplanation: `Rodrigo Santamaría estaba acorralado: a las 21:40 Don Aurelio le confirmó por WhatsApp que tenía las pruebas periciales de la falsificación de 2006 y que el lunes a las 9:00 lo denunciaría al Colegio de Abogados, lo que supondría su inhabilitación y cárcel. Sabiendo que tras la cena se celebraría la queimada y que Aurelio siempre bebía exclusivamente de su taza marcada con la letra "A", Rodrigo aprovechó el hueco entre las 23:05 (cuando Berta dejó la bandeja) y las 23:08 (cuando entró el Dr. Valdés) para entrar desde el pasillo oeste, aplicar cianuro potásico (obtenido de su taller de joyería en Vigo) en el borde de la taza "A", y salir al jardín lateral a arrojar el vial. Todos bebieron de la misma olla limpia, por lo que solo Aurelio murió.`,
    },
  },

  // --------------------------------------------------------------------------
  // CASO 02: LA ÚLTIMA STORY (MADRID)
  // --------------------------------------------------------------------------
  {
    id: 'story',
    number: 'CASO 02',
    title: 'La Última Story',
    subtitle: 'Una última story publicada demasiado tarde',
    location: 'Barrio de Salamanca, Madrid',
    duration: '2 h 30',
    actsLabel: '3 actos · 2 h 30',
    difficulty: 'Media-Alta',
    themeColor: '#9e1b32',
    audioTheme: 'heartbeat',
    pin: '2408',
    pinHint:
      'El cumpleaños de su perro Pomerania ("Toby") o la fecha de lanzamiento de su marca de cosmética que aparece en su biografía/cartel del salón: 24 de agosto (2408).',
    prologue: `Sábado, 14 de noviembre. Valeria Vane (28 años), la influencer de estilo de vida más influyente de España con 2,4 millones de seguidores, celebra una cena exclusiva en su ático de la calle Velázquez (Madrid) para presentar su nueva línea cosmética "VANE2408". A las 22:15 Valeria se retira a su dormitorio alegando una fuerte migraña. A las 23:30 se publica en su cuenta oficial de Instagram una Story en vídeo donde se la ve brindando de espaldas en la terraza. Sin embargo, a las 23:45 su representante entra en el dormitorio y la encuentra muerta en la cama. El forense determina que llevaba muerta desde las 22:30. Alguien publicó esa story una hora después de asesinarla.`,
    characters: [
      {
        id: 'c2_1',
        name: 'Hugo Ferrer',
        role: 'Representante y Socio Comercial',
        age: 35,
        wardrobe:
          'Total black moderno, zapatillas de diseño, móvil siempre en la mano.',
        publicBio:
          'Descubrió a Valeria hace 6 años y gestiona todos sus contratos publicitarios.',
        alibi:
          'De 22:20 a 23:25 estuve en el salón negociando por teléfono con el director de marketing de una marca de lujo y tomando copas con los demás. A las 23:45 subí a despertarla y la encontré muerta.',
        secret:
          'Llevas meses inflando las métricas de las campañas y quedándote un 15% extra de comisiones ocultas (unos 110.000 €). Valeria había contratado a un auditor externo para revisar los contratos el lunes.',
        knowsAboutOthers: [
          'Sabes que Valeria iba a anunciar mañana en directo que rompía su relación con Lucas (su novio) porque descubrió una infidelidad.',
          'Viste a Nora (la editora de vídeo) salir del dormitorio de Valeria a las 23:28 con el aro de luz apagado.',
        ],
        objectives: {
          act1: 'Evita que se hable de auditorías o contratos.',
          act2: 'Explica por qué tenías acceso a las claves de Instagram de Valeria (por trabajo), pero demuestra que no subiste la story.',
          act3: 'Ayuda a descubrir quién grabó el vídeo falso de la terraza.',
        },
      },
      {
        id: 'c2_2',
        name: 'Lucas Mendoza',
        role: 'Novio oficial y Piloto de automovilismo',
        age: 30,
        wardrobe: 'Chaqueta de cuero o polo ajustado, reloj deportivo.',
        publicBio:
          'Pareja mediática de Valeria desde hace dos años. Juntos facturaban campañas de pareja.',
        alibi:
          'A las 22:25 bajé al garaje del edificio a recoger unas cajas de champán del maletero de mi coche. Tardé 20 minutos porque me entretuve hablando con el portero. Subí a las 22:45.',
        secret:
          'Estabas engañando a Valeria con Claudia (su mejor amiga y estilista). Valeria os pilló ayer en unos mensajes y te dijo que mañana te humillaría públicamente en un directo de Instagram, arruinando tus patrocinios.',
        knowsAboutOthers: [
          'Cuando subiste del garaje a las 22:45, viste a Elena (la fundadora de la firma cosmética) guardando un frasco gotero en su bolso en el pasillo.',
          'Sabes que Valeria tomaba unas gotas fuertes para la migraña que guardaba en su mesilla.',
        ],
        objectives: {
          act1: 'Finge ser el novio perfecto y devastado.',
          act2: 'Oculta tu relación con Claudia hasta que sea imposible negarla.',
          act3: 'Confirma tu coartada con el registro del ascensor del garaje.',
        },
      },
      {
        id: 'c2_3',
        name: 'Claudia Reyes',
        role: 'Estilista y Mejor Amiga',
        age: 27,
        wardrobe:
          'Look muy trendy, gafas de sol en la cabeza, accesorios llamativos.',
        publicBio:
          'Inseparable de Valeria desde el instituto. Diseña todos sus estilismos.',
        alibi:
          'De 22:20 a 22:50 estuve en el vestidor preparando los 4 cambios de ropa para la sesión de fotos de mañana. Luego salí a la terraza a fumar con Marcos.',
        secret:
          'Eres la amante de Lucas desde hace cuatro meses. Además, esta tarde robaste de su vestidor un bolso Hermès edición limitada para venderlo porque estás arruinada por culpa de tus compras compulsivas.',
        knowsAboutOthers: [
          'Sabes que la mujer que sale de espaldas en la Story de las 23:30 NO es Valeria: lleva el vestido rojo que tú misma dejaste en el burro del vestidor a las 22:15, y además tiene un lunar en el hombro izquierdo que Valeria no tenía.',
          'Viste a Marcos (el fotógrafo) discutir muy tenso con Valeria antes de la cena.',
        ],
        objectives: {
          act1: 'No menciones el vestido rojo ni el bolso robado.',
          act2: 'Cuando salga la Story de las 23:30, fíjate bien en los detalles físicos del vídeo.',
          act3: 'Señala que quien grabó la Story quería simular que Valeria seguía viva a las 23:30.',
        },
      },
      {
        id: 'c2_4',
        name: 'Elena Navarro',
        role: 'Química y Socia del Laboratorio Cosmético',
        age: 41,
        wardrobe: 'Traje sastre impecable, aspecto profesional y sereno.',
        publicBio: 'Directora del laboratorio que fabrica la línea "VANE2408".',
        alibi:
          'Estuve en la terraza principal hablando con los invitados de 22:15 a 22:40. A las 22:40 entré al baño de invitados y luego me quedé en el salón.',
        secret:
          'Eres la asesina. La fórmula estrella de la crema "VANE2408" contenía un compuesto no homologado que causó quemaduras químicas graves a tres voluntarias en las pruebas clínicas. Valeria lo descubrió ayer y te dio un ultimátum: hoy mismo confesaría todo a Sanidad y a la prensa, lo que significaba tu ruina y prisión. A las 22:22 entraste en su dormitorio con la excusa de llevarle una infusión relajante y vertiste una dosis letal de succinilcolina (relajante muscular hospitalario sin rastro evidente) en su vaso de agua de la mesilla.',
        knowsAboutOthers: [
          'Sabes que Nora (la editora) tiene una complexión física idéntica a la de Valeria y suele hacerle de doble de luces.',
          'Viste a Hugo nervioso mirando hojas de cálculo en su iPad toda la noche.',
        ],
        objectives: {
          act1: 'Muéstrate colaborativa y ofrece explicaciones técnicas sobre las cremas.',
          act2: 'Intenta que las sospechas recaigan sobre Nora (quien subió la Story falsa) o sobre Lucas.',
          act3: 'Niega haber entrado al dormitorio a las 22:22.',
        },
      },
      {
        id: 'c2_5',
        name: 'Nora Soler',
        role: 'Community Manager y Editora de Vídeo',
        age: 25,
        wardrobe:
          'Estilo casual urbano, sudadera oversize o top moderno, auriculares al cuello.',
        publicBio:
          'Se encarga de grabar, editar y programar todo el contenido de Valeria.',
        alibi:
          'De 22:20 a 23:35 estuve en la sala de edición del ático montando los vídeos del evento. A las 23:30 publiqué la Story que Valeria me dejó programada.',
        secret:
          '¡FUI YO QUIEN GRABÓ Y SUBIÓ LA STORY FALSA A LAS 23:30, PERO NO LA MATÉ! Entré al dormitorio a las 23:20 para pedirle aprobación de un reel y la encontré muerta en la cama. Entré en pánico porque yo le había comprado ilegalmente esa tarde unas pastillas ansiolíticas sin receta en el mercado negro y pensé que había muerto por mi culpa. Me puse su vestido rojo, grabé una story de espaldas en la terraza a las 23:30 para ganar tiempo y que pareciera que seguía viva mientras yo borraba nuestros chats.',
        knowsAboutOthers: [
          'Cuando entraste al dormitorio a las 23:20, el vaso de agua de la mesilla estaba vacío y olía ligeramente a compuesto químico.',
          'Sabes que Valeria tenía un chat oculto con una abogada sobre el laboratorio de Elena.',
        ],
        objectives: {
          act1: 'Defiende que la Story de las 23:30 es real y que Valeria estaba viva.',
          act2: 'Cuando se descubra que llevabas su vestido rojo, confiesa por qué fingiste la Story, pero demuestra que ya estaba muerta.',
          act3: 'Ayuda a señalar quién tuvo acceso al dormitorio entre las 22:15 y las 22:30.',
        },
      },
      {
        id: 'c2_6',
        name: 'Marcos Gil',
        role: 'Fotógrafo y Ex-pareja de Valeria',
        age: 33,
        wardrobe: 'Camiseta negra básica, camisa abierta, estilo artístico.',
        publicBio:
          'Su primer novio y fotógrafo principal de todas sus campañas.',
        alibi:
          'De 22:15 a 22:45 estuve en la terraza trasera fumando y revisando las tarjetas SD de mi cámara. Luego charlé con Claudia.',
        secret:
          'Todavía estás enamorado de Valeria y guardabas fotos íntimas suyas en tu disco duro que ella te exigió borrar hoy mismo bajo amenaza de demandarte. Discutisteis antes de la cena, pero jamás le harías daño.',
        knowsAboutOthers: [
          'Desde la terraza trasera (que conecta con el ventanal del dormitorio) viste a las 22:23 a una mujer con traje sastre oscuro (Elena) salir rápidamente del dormitorio de Valeria.',
          'Sabes que Lucas y Claudia llevaban semanas comportándose de forma extraña.',
        ],
        objectives: {
          act1: 'Oculta el motivo de tu discusión previa a la cena.',
          act2: 'Aporta el dato crucial de la persona con traje sastre que viste a las 22:23.',
          act3: 'Confirma mediante los metadatos EXIF la hora real de las fotos de la noche.',
        },
      },
    ],
    crimeSceneRooms: [
      {
        id: 'dormitorio',
        name: 'Dormitorio Principal',
        clueTitle: 'Vaso de agua y frasco de migraleve',
        detail:
          'Valeria yace sobre la cama. En la mesilla hay un vaso de agua vacío con un ligero halo aceitoso en el fondo y una taza de infusión de tila sin tocar.',
      },
      {
        id: 'vestidor',
        name: 'Vestidor y Sala de Edición',
        clueTitle: 'El vestido rojo y un lunar',
        detail:
          'En el burro de ropa falta un vestido rojo satinado. En el ordenador de Nora hay un archivo borrado recientemente llamado "story_doble_toma2.mp4".',
      },
      {
        id: 'terraza',
        name: 'Terraza del Ático',
        clueTitle: 'Ángulo de grabación de la Story',
        detail:
          'La terraza trasera conecta directamente mediante un ventanal con el dormitorio principal. Desde aquí se tiene visión directa de quien entra y sale de la habitación.',
      },
      {
        id: 'salon_atico',
        name: 'Salón Showroom VANE2408',
        clueTitle: 'Cartel luminoso de lanzamiento',
        detail:
          'Un neón preside el salón con el lema de la marca y la fecha de nacimiento de su mascota/lanzamiento: "VANE · 2408".',
      },
    ],
    act1Clues: [
      {
        id: 'p2_1_1',
        type: 'Informe Forense',
        title: 'Data de la muerte y rigidez cadavérica',
        content:
          'Hora estimada del fallecimiento: entre las 22:25 y las 22:35. Esto hace físicamente imposible que Valeria grabara la Story de Instagram publicada a las 23:30.',
      },
      {
        id: 'p2_1_2',
        type: 'Captura de Pantalla',
        title: 'La Última Story (23:30)',
        content:
          'Vídeo de 6 segundos grabado desde atrás en la terraza: una mujer con melena castaña y vestido rojo brinda hacia el skyline de Madrid. Se aprecia un pequeño lunar oscuro en su omóplato izquierdo.',
      },
      {
        id: 'p2_1_3',
        type: 'Registro de Domótica',
        title: 'Apertura de puertas inteligentes del ático',
        content:
          '22:15 Puerta Dormitorio (Valeria entra) · 22:22 Puerta Dormitorio (Apertura desde pasillo) · 22:24 Puerta Dormitorio (Cierre) · 22:25 Ascensor Garaje (Lucas) · 23:20 Puerta Dormitorio (Apertura desde pasillo).',
      },
      {
        id: 'p2_1_4',
        type: 'Objeto',
        title: 'Tarjeta de invitación VIP',
        content:
          'En la invitación impresa sobre la mesa aparece el código de acceso WiFi y el aniversario de la marca: "2408".',
      },
    ],
    victimPhone: {
      owner: 'Valeria Vane',
      wallpaperText: 'VANE2408 · Madrid',
      chats: [
        {
          sender: 'Elena (Laboratorio)',
          time: '20:15',
          messages: [
            {
              from: 'victim',
              text: 'Elena, tengo los informes médicos de las tres chicas con quemaduras por el lote 4 de VANE2408. Mañana lo hago público.',
              time: '20:10',
            },
            {
              from: 'other',
              text: 'Valeria, por favor, si haces eso me meten en la cárcel y cierran el laboratorio. Déjame explicártelo esta noche en privado.',
              time: '20:15',
            },
          ],
        },
        {
          sender: 'Lucas (Novio)',
          time: '19:40',
          messages: [
            {
              from: 'victim',
              text: 'He visto los mensajes con Claudia. No montes un espectáculo en la cena, mañana anunciamos la ruptura.',
              time: '19:40',
            },
          ],
        },
        {
          sender: 'Nora (Editora)',
          time: '21:50',
          messages: [
            {
              from: 'other',
              text: 'Ya te he dejado lo que me pediste en el bolso, tómate solo media.',
              time: '21:50',
            },
          ],
        },
      ],
      photos: [
        {
          title: 'Informe Clínico Quemaduras Lote 4',
          caption:
            'Fotografía de un documento confidencial del Hospital La Paz vinculando la crema VANE2408 con lesiones dérmicas graves.',
        },
      ],
      notes: [
        {
          title: 'Guion Directo Domingo 12:00h',
          content:
            '1. Pedir perdón a mis seguidores y retirar toda la línea VANE2408 del mercado por negligencia del laboratorio de Elena Navarro.\n2. Comunicar mi ruptura con Lucas.',
        },
      ],
      voicemail: {
        from: 'Despacho Garrigues - Abogada',
        duration: '0:19',
        transcript:
          '"Valeria, soy Sofía de penal. Con las pruebas que me has enviado contra Elena Navarro, mañana mismo presentamos la denuncia por delito contra la salud pública. Ten mucho cuidado esta noche."',
      },
    },
    act2Clues: [
      {
        id: 'p2_2_1',
        type: 'Toxicología Avanzada',
        title: 'Sustancia hallada en el vaso de agua',
        content:
          'Se detecta Succinilcolina (bloqueante neuromuscular de uso clínico/farmacéutico) disuelta en el agua. Provoca parálisis respiratoria silenciosa en 3 minutos sin dejar convulsiones.',
      },
      {
        id: 'p2_2_2',
        type: 'Registro de Acceso',
        title: 'Inventario del Laboratorio de Elena Navarro',
        content:
          'Elena Navarro tiene acceso directo a reactivos químicos y relajantes musculares en su centro de I+D farmacéutico en Alcobendas.',
      },
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: Revelación sobre la Story de las 23:30',
      description:
        'La policía confirma que Nora Soler (la editora) tiene un lunar idéntico en el omóplato izquierdo y grabó la Story falsa a las 23:30 para encubrir que le había conseguido ansiolíticos sin receta a Valeria. Sin embargo, a las 23:20 Valeria ya llevaba casi una hora muerta.',
    },
    timelineEvents: [
      {
        id: 's1',
        time: '20:10',
        label:
          'Valeria advierte a Elena Navarro que mañana hará públicas las quemaduras de la crema.',
      },
      {
        id: 's2',
        time: '22:15',
        label: 'Valeria entra en su dormitorio con migraña.',
      },
      {
        id: 's3',
        time: '22:22',
        label:
          'La asesina entra al dormitorio y vierte succinilcolina en el vaso de agua de la mesilla.',
      },
      {
        id: 's4',
        time: '22:30',
        label: 'Valeria bebe agua y fallece por parada respiratoria.',
      },
      {
        id: 's5',
        time: '23:30',
        label:
          'Nora encuentra el cuerpo y graba una Story falsa haciéndose pasar por Valeria.',
      },
    ],
    solution: {
      culpritId: 'c2_4',
      culpritName: 'Elena Navarro (Socia del Laboratorio)',
      weapon: 'Succinilcolina disuelta en el vaso de agua de la mesilla',
      motive:
        'Evitar que Valeria denunciara al día siguiente los efectos tóxicos ocultos de la línea cosmética VANE2408, lo que habría supuesto su ruina y cárcel.',
      fullExplanation: `Aunque Nora Soler complicó la investigación al grabar la Story falsa a las 23:30 para ocultar su trapicheo de ansiolíticos, Valeria ya había muerto a las 22:30. La única persona que entró en el dormitorio entre las 22:15 y las 22:30 (registrado por la cerradura inteligente a las 22:22 y vista por Marcos desde la terraza trasera) fue Elena Navarro. Sabiendo que Valeria tenía migraña y bebería agua de su mesilla, Elena vertió succinilcolina obtenida de su laboratorio farmacéutico, provocando una muerte rápida y silenciosa para impedir que Valeria arruinara su carrera al día siguiente.`,
    },
  },

  // --------------------------------------------------------------------------
  // CASO 03: REENCUENTRO EN LA SIERRA (SIERRA DE MADRID)
  // --------------------------------------------------------------------------
  {
    id: 'sierra',
    number: 'CASO 03',
    title: 'Reencuentro en la Sierra',
    subtitle: 'Una casa aislada por la nieve y un secreto de hace 15 años',
    location: 'Puerto de Navacerrada, Madrid',
    duration: '2 h 30',
    actsLabel: '3 actos · 2 h 30',
    difficulty: 'Alta',
    themeColor: '#38bdf8',
    audioTheme: 'snow',
    pin: '2011',
    pinHint:
      'El año en que ocurrió el accidente en la carretera del puerto según el recorte de periódico del salón: 2011.',
    prologue: `Sábado, 12 de diciembre. Una ventisca histórica corta las carreteras de la Sierra de Guadarrama, dejando incomunicado el refugio de montaña de Andrés Salgado (38 años), un exitoso juez de instrucción que ha invitado a cinco antiguos compañeros de facultad para conmemorar el 15º aniversario de su graduación. Durante la cena, Andrés anuncia que ha reabierto en secreto un caso archivado en 2011: el atropello mortal de un ciclista en esa misma carretera en el que todos estuvieron implicados tras una fiesta universitaria, y que mañana por la mañana entregará al culpable. A las 00:10 se va la luz en el refugio durante 4 minutos. Cuando vuelve el generador a las 00:14, Andrés yace muerto junto al ventanal con un golpe mortal en la nuca causado por un atizador de hierro.`,
    characters: [
      {
        id: 'c3_1',
        name: 'Laura Benítez',
        role: 'Fiscal Anticorrupción',
        age: 38,
        wardrobe:
          'Jersey de cuello alto grueso, pantalones oscuros, aspecto firme.',
        publicBio:
          'Compañera de promoción de Andrés y candidata a Fiscal Jefe.',
        alibi:
          'Cuando se fue la luz a las 00:10 estaba en la cocina sirviendo infusiones junto a David. No me moví de allí hasta que encendimos las linternas de los móviles.',
        secret:
          'En 2011 ibas en el asiento del copiloto del coche que atropelló al ciclista y convenciste a los demás de huir para no manchar tu expediente de oposiciones. Sin embargo, tú NO conducías el coche.',
        knowsAboutOthers: [
          'Durante el apagón de 4 minutos, escuchaste pasos pesados bajando por la escalera de madera desde el altillo hacia el salón.',
          'Sabes que Paula (la arquitecta) lleva toda la noche tomando ansiolíticos porque estaba aterrada por la amenaza de Andrés.',
        ],
        objectives: {
          act1: 'Intenta dirigir la investigación con frialdad jurídica sin admitir que ibas en aquel coche de 2011.',
          act2: 'Confirma que David estuvo contigo en la cocina durante el apagón.',
          act3: 'Averigua quién conducía realmente el coche en 2011: esa persona tenía el mayor motivo para matar a Andrés.',
        },
      },
      {
        id: 'c3_2',
        name: 'David Morales',
        role: 'Periodista de Investigación',
        age: 39,
        wardrobe: 'Chaqueta de pana o franela, barba cuidada, libreta pequeña.',
        publicBio: 'Reportero en un diario nacional. Siempre busca exclusivas.',
        alibi:
          'Estuve en la cocina con Laura desde las 00:05 hasta las 00:15. Cuando se fue la luz a las 00:10, encendí la linterna de mi móvil a los 10 segundos y Laura estaba justo frente a mí.',
        secret:
          'En 2011 tú NO estabas en el coche del atropello (te fuiste antes de la fiesta), pero dos años después descubriste lo que hicieron tus amigos y chantajeaste al dueño del coche (Sergio) para que te financiara tu primer medio digital a cambio de tu silencio.',
        knowsAboutOthers: [
          'Sabes que el coche del atropello de 2011 estaba a nombre de Sergio (el empresario), pero Sergio estaba demasiado borracho aquella noche para conducir.',
          'Viste a Óscar (el cirujano) manipular el cuadro eléctrico del pasillo a las 23:55.',
        ],
        objectives: {
          act1: 'Haz preguntas incisivas a todos sobre dónde estaban en 2011.',
          act2: 'Oculta el chantaje que le hiciste a Sergio.',
          act3: 'Usa lo que viste en el cuadro eléctrico a las 23:55.',
        },
      },
      {
        id: 'c3_3',
        name: 'Dr. Óscar Rivas',
        role: 'Cirujano Traumatólogo',
        age: 38,
        wardrobe:
          'Jersey de cachemir oscuro, reloj metálico, actitud calculadora.',
        publicBio: 'Jefe de servicio en un hospital privado de Madrid.',
        alibi:
          'A las 00:08 subí al baño del piso superior. Cuando se fue la luz a las 00:10 me quedé parado en el descansillo esperando a que saltara el generador automático.',
        secret:
          'Eres el culpable. En 2011 eras tú quien conducía el coche de Sergio porque él estaba dormido atrás, y atropellaste al ciclista. Si Andrés reabría el caso mañana, perderías tu licencia médica y entrarías en prisión. A las 23:55 programaste un cortocircuito retardado en el cuadro eléctrico con un clip metálico y un temporizador de cocina, bajaste a oscuras a las 00:11 usando unas gafas de visión nocturna de caza que había en el armario del altillo, golpeaste a Andrés con el atizador y volviste a subir antes de las 00:14.',
        knowsAboutOthers: [
          'Sabes que Laura iba de copiloto aquella noche y fue quien dijo "acelera y vámonos".',
          'Como médico, puedes confirmar que Andrés murió de un único golpe seco en el cráneo.',
        ],
        objectives: {
          act1: 'Asegura que el apagón fue culpa de la tormenta de nieve.',
          act2: 'Intenta que todos crean que el dueño del coche (Sergio) era quien conducía en 2011.',
          act3: 'Niega haber bajado las escaleras durante los 4 minutos de oscuridad.',
        },
      },
      {
        id: 'c3_4',
        name: 'Paula Velasco',
        role: 'Arquitecta y Diseñadora',
        age: 37,
        wardrobe: 'Bufanda gruesa de lana, ropa cómoda de montaña elegante.',
        publicBio:
          'Diseñó la reforma de este mismo refugio de montaña para Andrés hace tres años.',
        alibi:
          'Estaba sentada en el sofá del rincón leyendo junto a la lámpara de pie. Cuando se fue la luz a las 00:10 me quedé quieta allí mismo paralizada por el miedo.',
        secret:
          'En 2011 ibas en el asiento trasero del coche. Durante años te comió la culpa y enviaste dinero anónimamente a la viuda del ciclista. El mes pasado le confesaste por carta a Andrés que tú ibas en ese coche, provocando que él organizara esta cena.',
        knowsAboutOthers: [
          'Como arquitecta del refugio, sabes que el generador eléctrico NUNCA tarda 4 minutos en arrancar (tarda 5 segundos), salvo que alguien manipule el cuadro principal.',
          'Durante el apagón sentiste una corriente de aire frío y el roce de alguien pasando muy rápido desde la escalera hacia el ventanal donde estaba Andrés.',
        ],
        objectives: {
          act1: 'Explica la anomalía técnica del generador eléctrico.',
          act2: 'Confiesa tu culpa moral por el accidente de 2011 cuando sea necesario.',
          act3: 'Ayuda a reconstruir quién condujo realmente aquel coche.',
        },
      },
      {
        id: 'c3_5',
        name: 'Sergio Castaño',
        role: 'Empresario Tecnológico',
        age: 39,
        wardrobe: 'Chaleco acolchado sobre camisa, aspecto deportivo.',
        publicBio:
          'Fundador de una startup de ciberseguridad. Mejor amigo de Andrés en la carrera.',
        alibi:
          'A las 00:05 salí al porche acristalado a intentar coger cobertura con el móvil. Estaba allí cuando se apagaron las luces a las 00:10 y me visteis a través del cristal cuando volvió la luz.',
        secret:
          'El coche del atropello de 2011 era tuyo, pero tú ibas completamente dormido en el asiento de atrás tras beber demasiado. Quien conducía tu coche aquella noche era Óscar Rivas. Además, llevas años pagando el silencio de David.',
        knowsAboutOthers: [
          'Tú estabas en el porche acristalado iluminado por la nieve de fuera: Paula y Laura pudieron verte perfectamente a través del cristal durante el apagón.',
          'Guardas en tu móvil un mensaje antiguo de 2011 donde Óscar te pedía perdón por "haber cogido las llaves de tu coche y haber arruinado la noche".',
        ],
        objectives: {
          act1: 'Demuestra tu coartada en el porche acristalado.',
          act2: 'Aclara que aunque el coche era tuyo, tú no conducías en 2011.',
          act3: 'Aporta la prueba de quién conducía realmente tu vehículo aquella noche.',
        },
      },
      {
        id: 'c3_6',
        name: 'Martín Salgado',
        role: 'Hermano menor de Andrés',
        age: 33,
        wardrobe: 'Sudadera térmica, botas de montaña, aspecto algo rebelde.',
        publicBio:
          'Guarda forestal en la Sierra. No estudió con ellos, estaba allí para cuidar el refugio.',
        alibi:
          'A las 00:05 fui al cuarto de calderas exterior para echar más leña y revisar el depósito de gasóleo. Volví a entrar a las 00:15 justo cuando ya gritabais.',
        secret:
          'Tenías una deuda de 25.000 € con unos prestamistas y esta tarde le pediste dinero a tu hermano Andrés. Discutisteis porque él se negó a dártelo hasta que dejaras las apuestas.',
        knowsAboutOthers: [
          'Tú guardabas unos prismáticos de visión nocturna de tu trabajo forestal en el armario del altillo superior; al revisar el armario después del crimen, viste que estaban cambiados de sitio y tenían un pequeño arañazo reciente.',
          'El cuadro eléctrico no sufrió ninguna subida de tensión por la nieve: alguien puenteó el fusible principal.',
        ],
        objectives: {
          act1: 'Oculta la discusión por dinero con tu hermano.',
          act2: 'Aporta tus conocimientos técnicos sobre el refugio y el equipo forestal del altillo.',
          act3: 'Conecta los prismáticos de visión nocturna con la persona que estaba en el piso de arriba.',
        },
      },
    ],
    crimeSceneRooms: [
      {
        id: 'ventanal',
        name: 'Salón y Ventanal Norte',
        clueTitle: 'Cuerpo de Andrés y Atizador',
        detail:
          'Andrés yace junto al ventanal. El atizador de hierro de la chimenea está en el suelo con restos de sangre. El golpe fue asestado con precisión quirúrgica en la base del cráneo a pesar de la oscuridad total.',
      },
      {
        id: 'cuadro',
        name: 'Pasillo y Cuadro Eléctrico',
        clueTitle: 'Fusible puenteado',
        detail:
          'Dentro de la caja de automáticos hay un clip metálico doblado que provocó el corte de 4 minutos exactamente a las 00:10.',
      },
      {
        id: 'altillo',
        name: 'Altillo y Baño Superior',
        clueTitle: 'Armario de equipo forestal',
        detail:
          'Sobre una estantería hay unos prismáticos de visión nocturna de Martín. En la goma del ocular derecho hay un rastro mínimo de gel hidroalcohólico hospitalario.',
      },
      {
        id: 'mesa_centro',
        name: 'Mesa de Estudio del Refugio',
        clueTitle: 'Recorte de prensa de 2011',
        detail:
          'Un recorte amarillento titulado: "Navacerrada, 14 de mayo de 2011: Muere un ciclista tras ser arrollado por un vehículo que se dio a la fuga".',
      },
    ],
    act1Clues: [
      {
        id: 'p3_1_1',
        type: 'Informe Forense',
        title: 'Precisión del golpe en oscuridad absoluta',
        content:
          'El asesino asestó un único impacto mortal en el hueso occipital de Andrés durante los 4 minutos de apagón total (00:10 - 00:14) sin tropezar con ningún mueble del salón.',
      },
      {
        id: 'p3_1_2',
        type: 'Evidencia Física',
        title: 'Cuadro eléctrico saboteado',
        content:
          'El apagón no fue causado por la tormenta: el diferencial general fue desconectado manualmente mediante un puente metálico instalado minutos antes.',
      },
      {
        id: 'p3_1_3',
        type: 'Ubicación durante el apagón',
        title: 'Mapa de posiciones a las 00:10',
        content:
          'Laura y David (Cocina, juntos) · Sergio (Porche acristalado, visible desde dentro) · Paula (Sofá rincón) · Martín (Cuarto calderas exterior) · Óscar (Piso superior / Altillo).',
      },
      {
        id: 'p3_1_4',
        type: 'Recorte de Prensa',
        title: 'Fecha del accidente sin resolver',
        content:
          'El accidente ocurrió en el año 2011. Andrés usaba ese año como PIN de su teléfono.',
      },
    ],
    victimPhone: {
      owner: 'Andrés Salgado (Juez)',
      wallpaperText: 'Verdad y Justicia · 2011',
      chats: [
        {
          sender: 'Paula (Arquitecta)',
          time: 'Ayer 18:20',
          messages: [
            {
              from: 'other',
              text: 'Andrés, no puedo vivir más con esto. En 2011 íbamos cuatro en el coche de Sergio. Yo iba detrás, Laura de copiloto y Óscar conducía.',
              time: '18:18',
            },
            {
              from: 'victim',
              text: 'Gracias por ser valiente, Paula. Mañana en el refugio le daré a Óscar la oportunidad de entregarse antes de emitir la orden de detención.',
              time: '18:20',
            },
          ],
        },
        {
          sender: 'Sergio (Empresario)',
          time: 'Hoy 14:10',
          messages: [
            {
              from: 'other',
              text: 'Andrés, te reenvío el SMS que guardé de mayo de 2011 donde Óscar reconoce que cogió mi coche esa noche.',
              time: '14:10',
            },
          ],
        },
      ],
      photos: [
        {
          title: 'Captura SMS Mayo 2011',
          caption:
            'Mensaje enviado por Óscar Rivas el 15/05/2011: "Sergio, te juro que no lo vi en la curva, cogí tus llaves porque tú ibas dormido. No digas nada a nadie o nos arruinamos la vida".',
        },
      ],
      notes: [
        {
          title: 'Auto de Reapertura - Caso 2011',
          content:
            'Imputado principal por homicidio imprudente y omisión del deber de socorro: Óscar Rivas (conductor del vehículo).',
        },
      ],
      voicemail: {
        from: 'Secretario Judicial - Juzgado nº 4',
        duration: '0:21',
        transcript:
          '"Señoría, ya tengo listo el auto de imputación contra el Dr. Óscar Rivas por el atropello de 2011. En cuanto baje usted mañana de la sierra lo firmamos."',
      },
    },
    act2Clues: [
      {
        id: 'p3_2_1',
        type: 'Prueba Científica',
        title: 'Rastro en los prismáticos de visión nocturna',
        content:
          'En el visor nocturno guardado en el altillo superior se halló clorhexidina y gel antiséptico quirúrgico, usado exclusivamente por personal médico como el Dr. Óscar Rivas.',
      },
      {
        id: 'p3_2_2',
        type: 'Cronología',
        title: 'El puente eléctrico',
        content:
          'El clip utilizado para provocar el cortocircuito retardado a las 00:10 es acero inoxidable de grado quirúrgico.',
      },
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: La pieza que faltaba del apagón',
      description:
        'Al revisar el bolsillo interior de la chaqueta de Óscar Rivas se encuentra un pequeño temporizador digital silencioso sincronizado exactamente a las 00:10.',
    },
    timelineEvents: [
      {
        id: 'm1',
        time: '2011',
        label:
          'Óscar Rivas conduce el coche de Sergio borracho, atropella a un ciclista y huye.',
      },
      {
        id: 'm2',
        time: '23:55',
        label:
          'Óscar sabotea el cuadro eléctrico para provocar un apagón de 4 minutos a las 00:10.',
      },
      {
        id: 'm3',
        time: '00:08',
        label:
          'Óscar sube al altillo superior y toma los prismáticos de visión nocturna de Martín.',
      },
      {
        id: 'm4',
        time: '00:11',
        label:
          'En oscuridad total, Óscar baja guiado por la visión nocturna y golpea a Andrés con el atizador.',
      },
      {
        id: 'm5',
        time: '00:14',
        label:
          'Óscar deja los prismáticos en el altillo justo antes de que vuelva la luz.',
      },
    ],
    solution: {
      culpritId: 'c3_3',
      culpritName: 'Dr. Óscar Rivas (El Cirujano)',
      weapon:
        'Atizador de hierro de la chimenea (ejecutado usando prismáticos de visión nocturna durante un apagón provocado)',
      motive:
        'Evitar ser detenido y perder su licencia médica al descubrir que Andrés tenía pruebas de que él conducía el coche en el atropello mortal de 2011.',
      fullExplanation: `Todos tenían coartadas verificables durante el apagón salvo Óscar Rivas, que estaba en el piso superior. Sabiendo que Andrés iba a imputarlo a la mañana siguiente gracias al testimonio de Paula y al SMS conservado por Sergio, Óscar saboteó el cuadro eléctrico a las 23:55 para provocar un corte de luz de 4 minutos a las 00:10. Subió al altillo, se equipó con los prismáticos de visión nocturna de Martín, bajó en silencio aprovechando la oscuridad absoluta (donde los demás estaban ciegos), asestó un golpe certero con el atizador en la nuca de Andrés y regresó arriba antes de las 00:14.`,
    },
  },

  // --------------------------------------------------------------------------
  // CASO 04: EL RETIRO DEL SILENCIO (EMPORDÀ)
  // --------------------------------------------------------------------------
  {
    id: 'retiro',
    number: 'CASO 04',
    title: 'El Retiro del Silencio',
    subtitle: 'Nadie podía hablar. Pero todos escribían.',
    location: 'Baix Empordà, Girona',
    duration: '2 h 30',
    actsLabel: '3 actos · 2 h 30',
    difficulty: 'Media',
    themeColor: '#10b981',
    audioTheme: 'noir',
    pin: '0430',
    pinHint:
      'La hora exacta del toque de campana del alba que rige la disciplina del monasterio y aparece en el reglamento del claustro: 04:30 (0430).',
    prologue: `Domingo, 8 de noviembre. En una antigua masía-monasterio del Empordà se celebra un exclusivo retiro de silencio de 72 horas dirigido por Julián Ferrer (52 años), gurú espiritual y autor de best-sellers de autoayuda. La regla es absoluta: está prohibido pronunciar una sola palabra; los asistentes solo pueden comunicarse mediante pequeñas libretas de notas y dejar sus teléfonos móviles custodiados en recepción. A las 21:00, tras la meditación nocturna en el claustro iluminado solo por velas, todos se retiran a sus celdas. A las 21:35, el ayudante encuentra a Julián muerto en su celda de meditación, asfixiado tras inhalar un incienso adulterado con monóxido/gases tóxicos mientras dormía con la puerta cerrada por dentro... aparentemente.`,
    characters: [
      {
        id: 'c4_1',
        name: 'Marta Rovira',
        role: 'Editora Literaria',
        age: 46,
        wardrobe: 'Ropa holgada de lino beige o blanco, aspecto zen.',
        publicBio:
          'Ha publicado los cuatro libros millonarios de Julián Ferrer.',
        alibi:
          'A las 21:05 fui a mi celda (nº 2) y me quedé leyendo con una vela hasta las 21:35. No salí al claustro.',
        secret:
          'Julián te había comunicado por nota esta tarde que rompía su contrato con tu editorial para autopublicarse, lo que suponía la quiebra de tu sello editorial. Le dejaste una nota suplicándole que lo reconsiderara, pero no lo mataste.',
        knowsAboutOthers: [
          'En tu libreta guardas la respuesta escrita de Julián a las 20:30: "No es por dinero, Marta; mañana voy a confesar ante todos que mi filosofía es una farsa".',
          'Viste a Héctor (el ex-socio) salir de la sala de calderas/inciensos a las 21:10 con las manos manchadas de hollín.',
        ],
        objectives: {
          act1: 'Respeta el espíritu sereno del retiro mientras ocultas tu desesperación editorial.',
          act2: 'Muestra la nota donde Julián anunciaba que confesaría que todo era una farsa.',
          act3: 'Señala quién tenía más que perder si el imperio espiritual de Julián caía.',
        },
      },
      {
        id: 'c4_2',
        name: 'Héctor Solís',
        role: 'Co-fundador y Gestor del Centro',
        age: 49,
        wardrobe:
          'Túnica o camisa de algodón orgánico oscura, mala de cuentas en la muñeca.',
        publicBio:
          'Socio de Julián. Gestiona los retiros de lujo (3.000 € por persona) y las donaciones.',
        alibi:
          'De 21:05 a 21:20 estuve en la sala de calderas revisando el tiro de las estufas de leña y preparando los pebeteros de incienso para la mañana siguiente. A las 21:20 entré en mi celda.',
        secret:
          'Eres el culpable. Llevas cinco años desviando las donaciones benéficas de la fundación de Julián a una cuenta en Andorra (más de 800.000 €). Julián descubrió el desfalco ayer y te escribió una nota diciendo que mañana lunes rompería el silencio para denunciarte ante los alumnos y la policía. A las 21:12 colocaste un cono de incienso modificado con carbón activado y cianuro de hidrógeno sólido en el pebetero de la celda de Julián antes de que él entrara, y cerraste el pestillo exterior simulando un cierre interior mediante un hilo fino que retiraste por debajo de la puerta.',
        knowsAboutOthers: [
          'Sabes que Inés (la alumna VIP) había pagado 50.000 € por una terapia privada que Julián canceló.',
          'Viste a Tomás (el periodista infiltrado) escondiendo una grabadora bajo su cojín en el claustro.',
        ],
        objectives: {
          act1: 'Mantén la calma absoluta y culpa a un accidente con las estufas de leña.',
          act2: 'Señala a Tomás como un infiltrado sospechoso.',
          act3: 'Intenta convencer a todos de que la puerta estaba cerrada por dentro y que fue un suicidio.',
        },
      },
      {
        id: 'c4_3',
        name: 'Inés Alcázar',
        role: 'Empresaria y Alumna del Retiro',
        age: 42,
        wardrobe: 'Chales de lana suave, ropa cómoda elegante.',
        publicBio:
          'Heredera de una cadena hotelera. Acudió al retiro buscando superar un divorcio.',
        alibi:
          'A las 21:05 entré en mi celda (nº 4). A las 21:15 salí un momento al baño común del claustro y volví a acostarme.',
        secret:
          'Tuviste una relación sentimental con Julián el año pasado y él te pidió 50.000 € para "ampliar el monasterio", pero luego te bloqueó. Viniste al retiro para exigirle tu dinero en persona.',
        knowsAboutOthers: [
          'Cuando saliste al baño a las 21:15, viste a Héctor agachado frente a la puerta de la celda de Julián tirando de un hilo fino antes de marcharse rápido.',
          'Sabes que en la recepción están guardados todos los móviles en una caja sin llave.',
        ],
        objectives: {
          act1: 'Oculta que tuviste un romance con el gurú.',
          act2: 'Revela lo que viste a las 21:15 frente a la puerta de la celda de Julián.',
          act3: 'Demuestra que la puerta no estaba cerrada desde dentro.',
        },
      },
      {
        id: 'c4_4',
        name: 'Tomás Bermejo',
        role: 'Periodista infiltrado (bajo nombre falso)',
        age: 34,
        wardrobe: 'Ropa sencilla de senderismo/retiro, libreta siempre lista.',
        publicBio:
          'Se inscribió como "Carlos, diseñador gráfico", pero es periodista de investigación.',
        alibi:
          'A las 21:05 fui al claustro a anotar mis observaciones del día y a las 21:18 entré en mi celda (nº 5).',
        secret:
          'Estás escribiendo un reportaje destapando las estafas financieras de la fundación de Julián y Héctor. No venías a matar a nadie, sino a conseguir pruebas.',
        knowsAboutOthers: [
          'Tienes fotografías tomadas con una microcámara de los extractos bancarios de la fundación en Andorra a nombre de Héctor Solís.',
          'Viste a Valeria/Nuria (la cocinera) echar unas hierbas extrañas en la infusión de Julián a las 20:45.',
        ],
        objectives: {
          act1: 'Intenta que no descubran que eres periodista hasta el Acto II.',
          act2: 'Saca a la luz los extractos bancarios de Andorra.',
          act3: 'Ayuda a unir todas las notas escritas durante el silencio.',
        },
      },
      {
        id: 'c4_5',
        name: 'Nuria Puig',
        role: 'Cocinera y Herbolaria del Monasterio',
        age: 37,
        wardrobe: 'Delantal de lino natural, pañuelo en el pelo.',
        publicBio:
          'Encargada de la dieta ayurvédica y las infusiones del retiro.',
        alibi:
          'De 21:00 a 21:35 estuve en la cocina limpiando y dejando en remojo los cereales del desayuno. A las 21:35 fui a llevar una jarra de agua a la celda de Julián y lo encontré muerto.',
        secret:
          'Echaste una dosis alta de valeriana y amapola silvestre en la infusión nocturna de Julián a las 20:45 para que durmiera profundamente y no descubriera que tu novio (un proveedor local) cobraba facturas duplicadas por las verduras ecológicas.',
        knowsAboutOthers: [
          'Gracias a tu infusión sedante, Julián quedó profundamente dormido nada más entrar en su celda a las 21:10, lo que explica por qué no se despertó al inhalar el humo tóxico.',
          'Sabes que Julián usaba siempre el horario del toque de campana del alba (04:30) como clave en su móvil.',
        ],
        objectives: {
          act1: 'Oculta que sedaste ligeramente su infusión nocturna.',
          act2: 'Cuando la autopsia revele sedantes suaves, confiesa lo de la valeriana para descartar que fuera la causa de la muerte.',
          act3: 'Explica por qué Julián no reaccionó al olor del incienso envenenado.',
        },
      },
      {
        id: 'c4_6',
        name: 'Gabriel Montes',
        role: 'Músico y Terapeuta de Cuencos Tibetanos',
        age: 40,
        wardrobe: 'Camisa amplia oscura, colgante étnico.',
        publicBio: 'Encargado de las sesiones sonoras del retiro.',
        alibi:
          'A las 21:05 fui a la sala de meditación a recoger mis cuencos tibetanos y luego me fui a mi celda (nº 6) a las 21:20.',
        secret:
          'Julián te había plagiado una composición musical entera para sus meditaciones guiadas en Spotify sin pagarte derechos de autor. Le exigiste 30.000 € por escrito antes de la cena.',
        knowsAboutOthers: [
          'Al pasar por el pasillo de celdas a las 21:14 oliste un olor químico acre (como almendras amargas/carbón) saliendo únicamente de la rendija de la celda de Julián.',
          'Viste a Héctor tirar un carrete de hilo de pescar en la papelera del claustro.',
        ],
        objectives: {
          act1: 'Habla de las notas escritas que se intercambiaron antes de dormir.',
          act2: 'Aporta el dato del olor químico acre en la rendija de la puerta a las 21:14.',
          act3: 'Conecta el hilo de pescar de la papelera con el truco del pestillo.',
        },
      },
    ],
    crimeSceneRooms: [
      {
        id: 'celda_julian',
        name: 'Celda del Maestro (nº 1)',
        clueTitle: 'Pebetero y Pestillo Interior',
        detail:
          'Julián yace en el futón. El pebetero de bronce contiene cenizas grises con olor químico. El pestillo interior estaba echado, pero tiene marcas recientes de rozadura metálica en su argolla.',
      },
      {
        id: 'claustro',
        name: 'Claustro y Papelera',
        clueTitle: 'Notas de Silencio y Carrete de Hilo',
        detail:
          'En la papelera del claustro hay un trozo de hilo de nailon transparente y una nota quemada parcialmente donde se lee: "...Mañana lunes romperé el silencio y entregaré las cuentas de Andorra a la policía — J."',
      },
      {
        id: 'calderas',
        name: 'Sala de Calderas e Inciensos',
        clueTitle: 'Caja de conos modificados',
        detail:
          'Junto a los suministros de Héctor hay una caja de conos de incienso artesanal y un frasco de ácido prúsico / cianuro sólido utilizado antiguamente para fumigar plagas de madera en la masía.',
      },
      {
        id: 'recepcion',
        name: 'Recepción del Monasterio',
        clueTitle: 'Reglamento del Retiro',
        detail:
          'En el cartel de normas enmarcado pone: "Silencio absoluto hasta el toque de campana del alba a las 04:30".',
      },
    ],
    act1Clues: [
      {
        id: 'p4_1_1',
        type: 'Informe Forense',
        title: 'Asfixia por inhalación tóxica',
        content:
          'Julián murió entre las 21:15 y las 21:25 por inhalación directa de gas cianhídrico desprendido al arder el cono de incienso de su celda. No hubo entrada forzada.',
      },
      {
        id: 'p4_1_2',
        type: 'Evidencia de la Puerta',
        title: 'El misterio de la habitación cerrada',
        content:
          'La puerta de la celda nº 1 estaba cerrada con el pestillo interior. Sin embargo, la argolla del pestillo presenta un surco de fricción incompatible con cerrarlo con la mano.',
      },
      {
        id: 'p4_1_3',
        type: 'Nota de Silencio',
        title: 'Fragmento recuperado en el claustro',
        content:
          'Nota con la caligrafía de Julián: "Se acabó encubrir el robo de las donaciones. Mañana a las 9:00 se acaba el silencio para ti."',
      },
      {
        id: 'p4_1_4',
        type: 'Normativa',
        title: 'Horario sagrado del retiro',
        content:
          'El toque de campana del alba es a las 04:30. Julián usaba esa cifra en todas sus cerraduras y teléfonos.',
      },
    ],
    victimPhone: {
      owner: 'Julián Ferrer',
      wallpaperText: 'Silencio Interior · 04:30',
      chats: [
        {
          sender: 'Héctor (Socio)',
          time: 'Ayer 22:00 (Antes de entregar móviles)',
          messages: [
            {
              from: 'victim',
              text: 'Héctor, tengo los extractos de la cuenta en Andorra. Has robado 800.000 € de la fundación.',
              time: '21:55',
            },
            {
              from: 'other',
              text: 'Julián, no hagas nada durante el retiro. El lunes hablamos y lo solucionamos.',
              time: '22:00',
            },
          ],
        },
        {
          sender: 'Marta (Editora)',
          time: 'Ayer 19:30',
          messages: [
            {
              from: 'victim',
              text: 'Marta, lo siento pero no puedo seguir escribiendo libros sobre una paz interior que no existe. Voy a confesar todo.',
              time: '19:30',
            },
          ],
        },
      ],
      photos: [
        {
          title: 'Extracto Bancario Crèdit Andorrà',
          caption:
            'Documento mostrando transferencias periódicas desde la Fundación Luz Interior hacia una cuenta titularidad de Héctor Solís.',
        },
      ],
      notes: [
        {
          title: 'Discurso para el lunes al romper el silencio',
          content:
            'Queridos alumnos: debo pediros perdón y denunciar públicamente que mi socio Héctor Solís ha desviado vuestras donaciones a Andorra.',
        },
      ],
      voicemail: {
        from: 'Auditoría Fiscal Barcelona',
        duration: '0:18',
        transcript:
          '"Señor Ferrer, confirmamos que el único con firma autorizada en las cuentas vaciadas de la fundación es Héctor Solís. Tiene usted pruebas suficientes para una querella criminal."',
      },
    },
    act2Clues: [
      {
        id: 'p4_2_1',
        type: 'Prueba Material',
        title: 'Hilo de nailon y pestillo',
        content:
          'El análisis de la argolla del pestillo de la celda nº 1 confirma que fue cerrado desde el exterior pasando un hilo de nailon por la argolla y retirándolo por debajo de la puerta tras encender el incienso envenenado.',
      },
      {
        id: 'p4_2_2',
        type: 'Química Forense',
        title: 'Composición del incienso',
        content:
          'El cono de incienso contenía cristales de fumigación almacenados en la sala de calderas a la que solo Héctor Solís tenía llave.',
      },
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: El móvil guardado en recepción',
      description:
        'Al revisar las cámaras del pasillo de recepción, se observa que a las 21:16 Héctor Solís intentó acceder a la caja de los teléfonos móviles para borrar los mensajes comprometedores de Julián, pero no conocía el PIN de 4 dígitos.',
    },
    timelineEvents: [
      {
        id: 'r1',
        time: '20:45',
        label:
          'Nuria sirve a Julián una infusión con valeriana para que duerma profundo.',
      },
      {
        id: 'r2',
        time: '21:08',
        label:
          'Héctor entra en la celda nº 1 y enciende un cono de incienso adulterado con veneno.',
      },
      {
        id: 'r3',
        time: '21:10',
        label:
          'Julián entra en su celda, se tumba sedado por la valeriana y se duerme al instante.',
      },
      {
        id: 'r4',
        time: '21:15',
        label:
          'Héctor cierra el pestillo desde fuera usando un hilo de nailon y lo retira por debajo de la puerta.',
      },
      {
        id: 'r5',
        time: '21:20',
        label:
          'Julián fallece asfixiado por el humo tóxico en la habitación aparentemente cerrada por dentro.',
      },
    ],
    solution: {
      culpritId: 'c4_2',
      culpritName: 'Héctor Solís (Co-fundador y Gestor)',
      weapon:
        'Cono de incienso adulterado con cristales fumigantes tóxicos + truco del pestillo con hilo de nailon',
      motive:
        'Evitar que Julián rompiera el silencio el lunes para denunciarlo por el desfalco de 800.000 € de la fundación hacia cuentas en Andorra.',
      fullExplanation: `Héctor Solís estaba a punto de ir a prisión por robar 800.000 € de las donaciones benéficas de la fundación. Aprovechando la regla absoluta de silencio del retiro y que era el único encargado de preparar los pebeteros de incienso, colocó un cono adulterado con fumigante tóxico en la celda de Julián antes de las 21:10. Como Nuria había puesto valeriana en la infusión de Julián, este se durmió profundamente nada más tumbarse y no notó el humo. A las 21:15 (visto por Inés), Héctor cerró el pestillo interior desde fuera usando un hilo de nailon para simular un suicidio en habitación cerrada.`,
    },
  },
];

// ============================================================================
// COMPONENTE PRINCIPAL: EL CLUB DEL MISTERIO
// ============================================================================
export default function App() {
  // Estados globales de navegación y partida
  const [screen, setScreen] = useState('home'); // 'home' | 'lobby' | 'game' | 'accusation' | 'resolution'
  const [selectedCase, setSelectedCase] = useState(CASES_DATA[0]);
  const [audioOn, setAudioOn] = useState(false);

  // Estado de roles y dossiers secretos
  const [selectedCharForModal, setSelectedCharForModal] = useState(null);
  const [dossierUnlocked, setDossierUnlocked] = useState(false);
  const [viewedCharacters, setViewedCharacters] = useState({});

  // Estado del Tablero de Investigación (Actos 1, 2, 3)
  const [currentAct, setCurrentAct] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showHostGuide, setShowHostGuide] = useState(false);

  // Estado del Móvil de la Víctima Interactivo
  const [phonePinInput, setPhonePinInput] = useState('');
  const [phoneUnlocked, setPhoneUnlocked] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [showPinHint, setShowPinHint] = useState(false);
  const [phoneAppTab, setPhoneAppTab] = useState('chats'); // 'chats' | 'photos' | 'notes' | 'voicemail'
  const [activeChatIndex, setActiveChatIndex] = useState(0);

  // Estado del Tablero de Hilo Rojo / Cronología (Acto 3)
  const [userTimelineOrder, setUserTimelineOrder] = useState([]);
  const [timelineChecked, setTimelineChecked] = useState(false);

  // Estado de Acusación Final y Resolución
  const [accusedCulprit, setAccusedCulprit] = useState('');
  const [accusedWeapon, setAccusedWeapon] = useState('');
  const [accusedMotive, setAccusedMotive] = useState('');
  const [accusationSubmitted, setAccusationSubmitted] = useState(false);

  // Inicializar caso
  const startCaseSetup = (caseObj) => {
    setSelectedCase(caseObj);
    setSelectedCharForModal(null);
    setDossierUnlocked(false);
    setViewedCharacters({});
    setCurrentAct(1);
    setSelectedRoom(caseObj.crimeSceneRooms[0]);
    setPhonePinInput('');
    setPhoneUnlocked(false);
    setPhoneError(false);
    setShowPinHint(false);
    setPhoneAppTab('chats');
    setActiveChatIndex(0);
    // Barajar eventos para el tablero de hilo rojo
    const shuffled = [...caseObj.timelineEvents].sort(
      () => Math.random() - 0.5
    );
    setUserTimelineOrder(shuffled);
    setTimelineChecked(false);
    setAccusedCulprit('');
    setAccusedWeapon('');
    setAccusedMotive('');
    setAccusationSubmitted(false);
    setScreen('lobby');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Control de sonido ambiental
  const toggleAudio = () => {
    if (audioOn) {
      audioEngine.stop();
      setAudioOn(false);
    } else {
      audioEngine.start(selectedCase?.audioTheme || 'noir');
      setAudioOn(true);
    }
  };

  useEffect(() => {
    return () => audioEngine.stop();
  }, []);

  // Manejo del teclado numérico del móvil de la víctima
  const handlePinDigit = (digit) => {
    audioEngine.playTone(580, 0.08);
    if (phonePinInput.length >= 4) return;
    const nextPin = phonePinInput + digit;
    setPhonePinInput(nextPin);
    setPhoneError(false);

    if (nextPin.length === 4) {
      if (nextPin === selectedCase.pin) {
        audioEngine.playTone(880, 0.25);
        setTimeout(() => setPhoneUnlocked(true), 250);
      } else {
        audioEngine.playTone(180, 0.3);
        setPhoneError(true);
        setTimeout(() => setPhonePinInput(''), 650);
      }
    }
  };

  // Mover eventos en la línea temporal del Acto 3
  const moveTimelineItem = (index, direction) => {
    const newOrder = [...userTimelineOrder];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;
    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;
    setUserTimelineOrder(newOrder);
    setTimelineChecked(false);
  };

  // Calcular puntuación final
  const calculateScore = () => {
    let score = 0;
    if (accusedCulprit === selectedCase.solution.culpritId) score += 50;
    if (accusedWeapon.trim().length > 4) score += 25;
    if (accusedMotive.trim().length > 4) score += 25;
    return score;
  };

  // ==========================================================================
  // RENDERIZADO: CABECERA GLOBAL
  // ==========================================================================
  const renderHeader = () => (
    <header className="sticky top-0 z-40 border-b border-[#d4af37]/20 bg-[#0b0c10]/95 backdrop-blur-md px-4 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
        <button
          onClick={() => setScreen('home')}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#9e1b32] to-[#580c19] border border-[#d4af37]/50 flex items-center justify-center shadow-lg">
            <Fingerprint className="w-5 h-5 text-[#d4af37]" />
          </div>
          <div>
            <span className="block font-serif text-base sm:text-lg tracking-wider text-[#f3efe6] font-bold leading-none">
              EL CLUB DEL MISTERIO
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#d4af37]">
              Expediente Interactivo
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHostGuide(!showHostGuide)}
            className="px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#14161d] hover:border-[#d4af37]/40 text-xs text-gray-300 flex items-center gap-1.5 transition"
            title="Guía rápida del anfitrión"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#d4af37]" />
            <span className="hidden sm:inline">Guía Cena</span>
          </button>

          <button
            onClick={toggleAudio}
            className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition ${
              audioOn
                ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#d4af37]'
                : 'border-white/10 bg-[#14161d] text-gray-400 hover:text-white'
            }`}
          >
            {audioOn ? (
              <Volume2 className="w-3.5 h-3.5 animate-pulse" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {audioOn ? 'Atmósfera ON' : 'Sonido'}
            </span>
          </button>
        </div>
      </div>

      {/* Modal desplegable de Guía del Anfitrión */}
      {showHostGuide && (
        <div className="max-w-5xl mx-auto mt-3 p-4 rounded-xl bg-[#14161d] border border-[#d4af37]/40 shadow-2xl text-sm text-gray-300">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-serif text-[#d4af37] font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Ritmo recomendado para una cena
              de 2h30 – 3h
            </h4>
            <button
              onClick={() => setShowHostGuide(false)}
              className="text-xs text-gray-400 hover:text-white"
            >
              Cerrar ✕
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <strong className="text-[#d4af37] block mb-1">
                1. Aperitivo (25 min)
              </strong>
              Repartid los 6 personajes. Cada invitado lee su Dossier Secreto en
              privado y se presenta en su papel.
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <strong className="text-[#d4af37] block mb-1">
                2. Entrantes · Acto I (40 min)
              </strong>
              Leed el informe forense, explorad la escena del crimen y debatid
              las primeras coartadas.
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <strong className="text-[#d4af37] block mb-1">
                3. Principal · Acto II (45 min)
              </strong>
              Descubrid el PIN de 4 dígitos, desbloquead el móvil de la víctima
              y confrontad sus chats.
            </div>
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
              <strong className="text-[#d4af37] block mb-1">
                4. Postre · Acto III y Veredicto
              </strong>
              Ordenad el Hilo Rojo, votad al culpable en secreto y leed la
              resolución completa.
            </div>
          </div>
        </div>
      )}
    </header>
  );

  // ==========================================================================
  // PANTALLA 1: BIBLIOTECA DE CASOS
  // ==========================================================================
  const renderHome = () => (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#9e1b32]/20 border border-[#9e1b32]/50 text-[#f3b6c0] text-xs uppercase tracking-widest mb-4">
          <Skull className="w-3.5 h-3.5" /> Cenas con asesinato desde el móvil
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#f3efe6] leading-tight mb-4">
          Uno de tus amigos es el culpable.{' '}
          <span className="text-[#d4af37] italic">
            Y no lo sabrás hasta el final.
          </span>
        </h1>
        <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
          Cuatro expedientes completos diseñados para jugar alrededor de una
          mesa. Sin imprimir nada: repartid los personajes, explorad la escena
          del crimen y desbloquead el móvil de la víctima.
        </p>
      </div>

      {/* Cuadrícula de los 4 Casos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CASES_DATA.map((item) => (
          <div
            key={item.id}
            className="group relative rounded-2xl bg-[#14161d] border border-white/10 hover:border-[#d4af37]/60 p-6 transition-all duration-300 flex flex-col justify-between shadow-xl overflow-hidden"
          >
            {/* Marca de agua decorativa */}
            <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition">
              <Fingerprint className="w-40 h-40 text-[#d4af37]" />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-1 rounded bg-[#9e1b32]/25 border border-[#9e1b32]/50 text-[#f5b7c2] text-xs font-bold tracking-wider">
                  {item.number}
                </span>
                <span className="text-xs text-gray-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#d4af37]" />{' '}
                  {item.actsLabel}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-[#d4af37] uppercase tracking-wider mb-1">
                <MapPin className="w-3.5 h-3.5" /> {item.location}
              </div>

              <h2 className="font-serif text-2xl font-bold text-[#f3efe6] mb-2 group-hover:text-[#d4af37] transition">
                {item.title}
              </h2>

              <p className="text-sm text-gray-300 font-medium mb-3">
                {item.subtitle}
              </p>
              <p className="text-xs text-gray-400 leading-relaxed line-clamp-3 mb-6">
                {item.prologue}
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#d4af37]" /> 4–6 jug.
                </span>
                <span>·</span>
                <span>Dificultad: {item.difficulty}</span>
              </div>

              <button
                onClick={() => startCaseSetup(item)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b59024] text-[#0b0c10] font-bold text-xs sm:text-sm flex items-center gap-1.5 hover:brightness-110 transition shadow-lg"
              >
                Abrir expediente <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================================================
  // PANTALLA 2: SALA DE REPARTO DE PERSONAJES Y AMBIENTACIÓN
  // ==========================================================================
  const renderLobby = () => (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10">
      {/* Navegación superior */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          onClick={() => setScreen('home')}
          className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Cambiar de caso
        </button>
        <span className="text-xs uppercase tracking-widest text-[#d4af37]">
          Fase 1 · Ambientación y Roles Secretos
        </span>
      </div>

      {/* Tarjeta de Prólogo / Lectura dramatizada */}
      <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/30 p-6 sm:p-8 mb-8 shadow-2xl relative">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-[#9e1b32] uppercase">
              {selectedCase.number} · {selectedCase.location}
            </span>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#f3efe6] mt-1">
              {selectedCase.title}
            </h1>
          </div>
          <button
            onClick={toggleAudio}
            className="px-3.5 py-2 rounded-xl bg-black/50 border border-[#d4af37]/40 text-xs text-[#d4af37] flex items-center gap-2 hover:bg-[#d4af37]/10 transition"
          >
            {audioOn ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            {audioOn ? 'Pausar ambiente sonoro' : 'Activar atmósfera sonora'}
          </button>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-black/40 border-l-4 border-[#9e1b32] text-gray-200 text-sm sm:text-base leading-relaxed font-serif italic">
          “{selectedCase.prologue}”
        </div>

        <p className="mt-4 text-xs text-gray-400 flex items-center gap-2">
          <Info className="w-4 h-4 text-[#d4af37] shrink-0" />
          Instrucción: Leed este prólogo en voz alta. Después, cada jugador
          elige uno de los 6 sospechosos y consulta su Dossier Secreto sin que
          los demás miren la pantalla.
        </p>
      </div>

      {/* Cuadrícula de 6 Sospechosos */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#f3efe6] flex items-center gap-2">
          <Users className="w-5 h-5 text-[#d4af37]" /> Los 6 Sospechosos
        </h2>
        <span className="text-xs text-gray-400">
          Dossiers leídos: {Object.keys(viewedCharacters).length} / 6
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {selectedCase.characters.map((char) => {
          const isRead = !!viewedCharacters[char.id];
          return (
            <div
              key={char.id}
              className={`rounded-xl border p-5 transition flex flex-col justify-between ${
                isRead
                  ? 'bg-[#14161d]/70 border-[#d4af37]/40'
                  : 'bg-[#14161d] border-white/10 hover:border-[#d4af37]/50'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#f3efe6]">
                      {char.name}
                    </h3>
                    <p className="text-xs text-[#d4af37] font-medium">
                      {char.role} · {char.age} años
                    </p>
                  </div>
                  {isRead && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[10px] flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Listo
                    </span>
                  )}
                </div>

                <p className="text-xs text-gray-300 leading-relaxed mb-3">
                  {char.publicBio}
                </p>

                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 text-[11px] text-gray-400 mb-4">
                  <strong className="text-gray-200">Vestuario sugerido:</strong>{' '}
                  {char.wardrobe}
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedCharForModal(char);
                  setDossierUnlocked(false);
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-[#9e1b32]/25 hover:bg-[#9e1b32]/40 border border-[#9e1b32]/60 text-[#f8c4cd] text-xs font-bold flex items-center justify-center gap-2 transition"
              >
                <Lock className="w-3.5 h-3.5" /> Ver mi Dossier Secreto
              </button>
            </div>
          );
        })}
      </div>

      {/* Botón para iniciar la investigación */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#14161d] via-[#1c161d] to-[#14161d] border border-[#d4af37]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#f3efe6]">
            ¿Todos conocen ya su papel y su secreto?
          </h3>
          <p className="text-xs text-gray-400">
            Pasad al Tablero de Investigación para abrir el Acto I, inspeccionar
            la escena y analizar las primeras pruebas.
          </p>
        </div>
        <button
          onClick={() => {
            setScreen('game');
            setCurrentAct(1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b59024] text-[#0b0c10] font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition shadow-xl shrink-0"
        >
          Comenzar Acto I <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* MODAL DE DOSSIER SECRETO CON PANTALLA DE PRIVACIDAD */}
      {selectedCharForModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-xl w-full rounded-2xl bg-[#14161d] border border-[#d4af37]/50 p-6 sm:p-8 shadow-2xl my-8">
            {!dossierUnlocked ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 rounded-full bg-[#9e1b32]/20 border border-[#9e1b32] flex items-center justify-center mx-auto mb-4">
                  <EyeOff className="w-8 h-8 text-[#d4af37]" />
                </div>
                <span className="text-xs uppercase tracking-widest text-[#9e1b32] font-bold">
                  CONFIDENCIAL · SOLO PARA UN JUGADOR
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#f3efe6] mt-2 mb-3">
                  Dossier de {selectedCharForModal.name}
                </h3>
                <p className="text-sm text-gray-300 mb-6 max-w-md mx-auto">
                  Asegúrate de que nadie más está mirando esta pantalla. Aquí
                  descubrirás tu coartada, tu secreto oculto y si eres inocente
                  o el asesino.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => setSelectedCharForModal(null)}
                    className="px-5 py-2.5 rounded-xl border border-white/15 text-gray-300 text-sm hover:bg-white/5"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      setDossierUnlocked(true);
                      setViewedCharacters((prev) => ({
                        ...prev,
                        [selectedCharForModal.id]: true,
                      }));
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#d4af37] text-[#0b0c10] font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <Eye className="w-4 h-4" /> Nadie mira, abrir mi expediente
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                  <div>
                    <span className="text-xs text-[#d4af37] uppercase tracking-wider">
                      EXPEDIENTE PERSONAL
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-[#f3efe6]">
                      {selectedCharForModal.name}
                    </h3>
                    <p className="text-xs text-gray-400">
                      {selectedCharForModal.role}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedCharForModal(null)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-white hover:bg-white/20"
                  >
                    Ocultar ✕
                  </button>
                </div>

                <div className="space-y-4 text-sm max-h-[65vh] overflow-y-auto pr-1">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/10">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">
                      Tu Coartada Declarada
                    </h4>
                    <p className="text-gray-200 leading-relaxed">
                      {selectedCharForModal.alibi}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#9e1b32]/15 border border-[#9e1b32]/50">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#f5b7c2] mb-1">
                      Tu Secreto Oculto (¡No lo confieses fácilmente!)
                    </h4>
                    <p className="text-gray-100 leading-relaxed">
                      {selectedCharForModal.secret}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-[#d4af37]/30">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
                      Lo que sabes de los demás (Úsalo para debatir)
                    </h4>
                    <ul className="space-y-2 text-gray-300 text-xs">
                      {selectedCharForModal.knowsAboutOthers.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#d4af37] font-bold">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/10">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-2">
                      Tus Objetivos por Acto
                    </h4>
                    <div className="space-y-1.5 text-xs text-gray-300">
                      <p>
                        <strong className="text-white">Acto I:</strong>{' '}
                        {selectedCharForModal.objectives.act1}
                      </p>
                      <p>
                        <strong className="text-white">Acto II:</strong>{' '}
                        {selectedCharForModal.objectives.act2}
                      </p>
                      <p>
                        <strong className="text-white">Acto III:</strong>{' '}
                        {selectedCharForModal.objectives.act3}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex justify-end">
                  <button
                    onClick={() => setSelectedCharForModal(null)}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#d4af37] text-[#0b0c10] font-bold text-sm"
                  >
                    Entendido, ocultar expediente
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  // ==========================================================================
  // PANTALLA 3: TABLERO DE INVESTIGACIÓN (ACTOS I, II Y III)
  // ==========================================================================
  const renderGameBoard = () => (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8">
      {/* Barra superior de progreso de Actos */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          onClick={() => setScreen('lobby')}
          className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Volver a Dossiers
        </button>

        <div className="flex items-center gap-1.5 bg-[#14161d] p-1 rounded-xl border border-white/10">
          {[1, 2, 3].map((actNum) => (
            <button
              key={actNum}
              onClick={() => setCurrentAct(actNum)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                currentAct === actNum
                  ? 'bg-[#d4af37] text-[#0b0c10] shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Acto {actNum === 1 ? 'I' : actNum === 2 ? 'II' : 'III'}
            </button>
          ))}
        </div>
      </div>

      {/* --------------------------------------------------------------------
          ACTO I: LA ESCENA DEL CRIMEN Y PRIMERAS PRUEBAS
         -------------------------------------------------------------------- */}
      {currentAct === 1 && (
        <div className="space-y-6">
          <div className="border-b border-white/10 pb-4">
            <span className="text-xs uppercase tracking-widest text-[#9e1b32] font-bold">
              Acto I · Aperitivo y Entrantes (40 min)
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3efe6] mt-1">
              La Escena del Crimen y Primeros Indicios
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Explorad cada estancia del plano y revisad las 4 pruebas
              iniciales. Cada sospechoso debe explicar dónde estaba a la hora
              del crimen.
            </p>
          </div>

          {/* Plano Interactivo de la Escena */}
          <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/30 p-5 sm:p-6">
            <h3 className="font-serif text-lg font-bold text-[#d4af37] mb-3 flex items-center gap-2">
              <Compass className="w-5 h-5" /> Plano Interactivo:{' '}
              {selectedCase.location}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
              {selectedCase.crimeSceneRooms.map((room) => {
                const active = selectedRoom?.id === room.id;
                return (
                  <button
                    key={room.id}
                    onClick={() => setSelectedRoom(room)}
                    className={`p-3 rounded-xl border text-left transition ${
                      active
                        ? 'bg-[#9e1b32]/25 border-[#d4af37] text-white shadow-lg'
                        : 'bg-black/40 border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                  >
                    <span className="block text-[10px] uppercase tracking-wider text-[#d4af37] mb-0.5">
                      Estancia
                    </span>
                    <span className="font-serif text-xs sm:text-sm font-bold block">
                      {room.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedRoom && (
              <div className="p-4 rounded-xl bg-black/50 border border-[#d4af37]/30">
                <div className="flex items-center gap-2 text-xs font-bold text-[#d4af37] uppercase mb-1">
                  <Search className="w-3.5 h-3.5" /> Hallazgo en{' '}
                  {selectedRoom.name}: {selectedRoom.clueTitle}
                </div>
                <p className="text-sm text-gray-200 leading-relaxed">
                  {selectedRoom.detail}
                </p>
              </div>
            )}
          </div>

          {/* Pruebas Documentales del Acto I */}
          <div>
            <h3 className="font-serif text-lg font-bold text-[#f3efe6] mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#d4af37]" /> Expediente de
              Pruebas · Acto I
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedCase.act1Clues.map((clue) => (
                <div
                  key={clue.id}
                  className="p-4 rounded-xl bg-[#14161d] border border-white/10 hover:border-[#d4af37]/40 transition"
                >
                  <span className="inline-block px-2 py-0.5 rounded bg-white/5 text-[10px] uppercase tracking-wider text-[#d4af37] mb-1.5">
                    {clue.type}
                  </span>
                  <h4 className="font-serif text-base font-bold text-[#f3efe6] mb-1.5">
                    {clue.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    {clue.content}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={() => {
                setCurrentAct(2);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b59024] text-[#0b0c10] font-bold text-sm flex items-center gap-2 shadow-lg"
            >
              Avanzar al Acto II (El Móvil de la Víctima){' '}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------
          ACTO II: EL MÓVIL DE LA VÍCTIMA INTERACTIVO Y CONTRADICCIONES
         -------------------------------------------------------------------- */}
      {currentAct === 2 && (
        <div className="space-y-6">
          <div className="border-b border-white/10 pb-4">
            <span className="text-xs uppercase tracking-widest text-[#9e1b32] font-bold">
              Acto II · Plato Principal (45 min)
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3efe6] mt-1">
              El Móvil de la Víctima y Contradicciones
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Habéis recuperado el teléfono personal de{' '}
              {selectedCase.victimPhone.owner}. Necesitáis introducir el código
              PIN de 4 dígitos oculto en las pistas del Acto I.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* SIMULACIÓN INTERACTIVA DE SMARTPHONE DE LA VÍCTIMA */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-[330px] rounded-[2.5rem] bg-[#090a0d] border-[6px] border-[#262936] shadow-2xl overflow-hidden">
                {/* Notch superior */}
                <div className="bg-black px-6 py-2.5 flex items-center justify-between text-[10px] text-gray-400">
                  <span>23:45</span>
                  <div className="w-16 h-3.5 bg-[#14161d] rounded-full" />
                  <span>5G · 42%</span>
                </div>

                {!phoneUnlocked ? (
                  /* PANTALLA DE BLOQUEO CON PIN */
                  <div className="p-6 text-center bg-gradient-to-b from-[#14161d] to-[#090a0d] min-h-[450px] flex flex-col justify-between">
                    <div>
                      <Lock className="w-7 h-7 text-[#d4af37] mx-auto mb-2" />
                      <p className="text-xs text-gray-400">
                        {selectedCase.victimPhone.owner}
                      </p>
                      <h4 className="font-serif text-base font-bold text-white mt-0.5">
                        Introduce el PIN de 4 dígitos
                      </h4>

                      {/* Puntos indicadores del PIN */}
                      <div className="flex justify-center gap-3 my-4">
                        {[0, 1, 2, 3].map((idx) => (
                          <div
                            key={idx}
                            className={`w-3.5 h-3.5 rounded-full border transition ${
                              phoneError
                                ? 'bg-red-500 border-red-500 animate-bounce'
                                : phonePinInput.length > idx
                                ? 'bg-[#d4af37] border-[#d4af37]'
                                : 'border-gray-500'
                            }`}
                          />
                        ))}
                      </div>
                      {phoneError && (
                        <p className="text-[11px] text-red-400 mb-2">
                          Código incorrecto
                        </p>
                      )}
                    </div>

                    {/* Teclado numérico */}
                    <div className="grid grid-cols-3 gap-2.5 max-w-[220px] mx-auto">
                      {[
                        '1',
                        '2',
                        '3',
                        '4',
                        '5',
                        '6',
                        '7',
                        '8',
                        '9',
                        '',
                        '0',
                        '⌫',
                      ].map((key, i) => {
                        if (key === '') return <div key={i} />;
                        return (
                          <button
                            key={i}
                            onClick={() => {
                              if (key === '⌫') {
                                setPhonePinInput((prev) => prev.slice(0, -1));
                              } else {
                                handlePinDigit(key);
                              }
                            }}
                            className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 active:bg-[#d4af37] active:text-black text-white font-bold text-lg flex items-center justify-center transition mx-auto"
                          >
                            {key}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4">
                      <button
                        onClick={() => setShowPinHint(!showPinHint)}
                        className="text-[11px] text-[#d4af37] underline"
                      >
                        {showPinHint
                          ? 'Ocultar pista del PIN'
                          : '¿Atascados? Ver pista del PIN'}
                      </button>
                      {showPinHint && (
                        <p className="text-[11px] text-gray-300 mt-1.5 bg-black/60 p-2 rounded-lg">
                          {selectedCase.pinHint}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  /* SMARTPHONE DESBLOQUEADO */
                  <div className="bg-[#0e1015] min-h-[460px] flex flex-col justify-between">
                    <div className="p-3 bg-[#14161d] border-b border-white/10 flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <Unlock className="w-3.5 h-3.5" /> Desbloqueado
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {selectedCase.victimPhone.owner}
                      </span>
                    </div>

                    {/* Contenido de la App activa en el móvil */}
                    <div className="p-3.5 flex-1 overflow-y-auto max-h-[340px]">
                      {phoneAppTab === 'chats' && (
                        <div className="space-y-3">
                          <div className="flex gap-1.5 overflow-x-auto pb-1">
                            {selectedCase.victimPhone.chats.map((chat, idx) => (
                              <button
                                key={idx}
                                onClick={() => setActiveChatIndex(idx)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] whitespace-nowrap font-medium ${
                                  activeChatIndex === idx
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white/10 text-gray-300'
                                }`}
                              >
                                {chat.sender.split(' ')[0]}
                              </button>
                            ))}
                          </div>

                          <div className="p-2.5 rounded-xl bg-black/50 border border-white/5 space-y-2">
                            <p className="text-[11px] font-bold text-emerald-400 border-b border-white/10 pb-1">
                              Chat con{' '}
                              {
                                selectedCase.victimPhone.chats[activeChatIndex]
                                  .sender
                              }
                            </p>
                            {selectedCase.victimPhone.chats[
                              activeChatIndex
                            ].messages.map((m, i) => (
                              <div
                                key={i}
                                className={`p-2 rounded-lg text-xs ${
                                  m.from === 'victim'
                                    ? 'bg-emerald-950/80 text-emerald-100 ml-4'
                                    : 'bg-white/10 text-gray-200 mr-4'
                                }`}
                              >
                                <p>{m.text}</p>
                                <span className="block text-[9px] text-gray-400 text-right mt-1">
                                  {m.time}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {phoneAppTab === 'photos' && (
                        <div className="space-y-3">
                          <h5 className="text-xs font-bold text-[#d4af37]">
                            Galería Reciente
                          </h5>
                          {selectedCase.victimPhone.photos.map((ph, i) => (
                            <div
                              key={i}
                              className="p-3 rounded-xl bg-black/60 border border-[#d4af37]/30"
                            >
                              <div className="h-24 rounded-lg bg-gradient-to-br from-[#9e1b32]/30 to-black flex items-center justify-center mb-2 border border-white/10">
                                <ImageIcon className="w-8 h-8 text-[#d4af37]" />
                              </div>
                              <p className="text-xs font-bold text-white mb-1">
                                {ph.title}
                              </p>
                              <p className="text-[11px] text-gray-300 leading-relaxed">
                                {ph.caption}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {phoneAppTab === 'notes' && (
                        <div className="space-y-3">
                          <h5 className="text-xs font-bold text-amber-400">
                            Notas Privadas
                          </h5>
                          {selectedCase.victimPhone.notes.map((n, i) => (
                            <div
                              key={i}
                              className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30"
                            >
                              <p className="text-xs font-bold text-amber-200 mb-1">
                                {n.title}
                              </p>
                              <p className="text-xs text-gray-200 whitespace-pre-line leading-relaxed">
                                {n.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {phoneAppTab === 'voicemail' && (
                        <div className="space-y-3">
                          <h5 className="text-xs font-bold text-sky-400">
                            Buzón de Voz (1 mensaje)
                          </h5>
                          <div className="p-3 rounded-xl bg-sky-950/20 border border-sky-500/30">
                            <div className="flex items-center justify-between text-xs text-sky-300 font-bold mb-2">
                              <span>
                                {selectedCase.victimPhone.voicemail.from}
                              </span>
                              <span>
                                {selectedCase.victimPhone.voicemail.duration}
                              </span>
                            </div>
                            <button
                              onClick={() => audioEngine.playTone(440, 0.4)}
                              className="w-full py-1.5 mb-2 rounded bg-sky-500/20 text-sky-300 text-xs flex items-center justify-center gap-1.5"
                            >
                              <Play className="w-3 h-3" /> Reproducir nota de
                              voz
                            </button>
                            <p className="text-xs text-gray-200 italic leading-relaxed">
                              {selectedCase.victimPhone.voicemail.transcript}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Barra inferior de apps del smartphone */}
                    <div className="grid grid-cols-4 bg-[#14161d] border-t border-white/10 p-2 text-[10px]">
                      {[
                        { id: 'chats', icon: MessageSquare, label: 'Chats' },
                        { id: 'photos', icon: ImageIcon, label: 'Fotos' },
                        { id: 'notes', icon: StickyNote, label: 'Notas' },
                        { id: 'voicemail', icon: Voicemail, label: 'Buzón' },
                      ].map((tab) => {
                        const Icon = tab.icon;
                        return (
                          <button
                            key={tab.id}
                            onClick={() => setPhoneAppTab(tab.id)}
                            className={`flex flex-col items-center gap-1 py-1 rounded-lg ${
                              phoneAppTab === tab.id
                                ? 'text-[#d4af37] bg-white/5'
                                : 'text-gray-400'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* NUEVAS PRUEBAS FORENSES DEL ACTO II */}
            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-serif text-lg font-bold text-[#f3efe6] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#9e1b32]" /> Informes
                Periciales · Acto II
              </h3>

              {selectedCase.act2Clues.map((clue) => (
                <div
                  key={clue.id}
                  className="p-5 rounded-2xl bg-[#14161d] border border-[#9e1b32]/40 shadow-lg"
                >
                  <span className="inline-block px-2.5 py-0.5 rounded bg-[#9e1b32]/20 text-[10px] uppercase tracking-wider text-[#f5b7c2] font-bold mb-2">
                    {clue.type}
                  </span>
                  <h4 className="font-serif text-lg font-bold text-[#f3efe6] mb-1.5">
                    {clue.title}
                  </h4>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {clue.content}
                  </p>
                </div>
              ))}

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-xs text-gray-400">
                <strong className="text-[#d4af37] block mb-1">
                  Ronda de Interrogatorio Cruzado:
                </strong>
                Con los mensajes del móvil de la víctima sobre la mesa, varios
                sospechosos ya no pueden sostener sus mentiras iniciales.
                ¡Exigid explicaciones antes de pasar al Acto III!
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <button
              onClick={() => setCurrentAct(1)}
              className="px-4 py-2.5 rounded-xl border border-white/10 text-xs text-gray-300"
            >
              ← Volver al Acto I
            </button>
            <button
              onClick={() => {
                setCurrentAct(3);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b59024] text-[#0b0c10] font-bold text-sm flex items-center gap-2 shadow-lg"
            >
              Avanzar al Acto III (El Giro Final){' '}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------
          ACTO III: EL GIRO FINAL Y TABLERO DE HILO ROJO
         -------------------------------------------------------------------- */}
      {currentAct === 3 && (
        <div className="space-y-6">
          <div className="border-b border-white/10 pb-4">
            <span className="text-xs uppercase tracking-widest text-[#9e1b32] font-bold">
              Acto III · Postre y Deducción Final
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3efe6] mt-1">
              El Giro Argumental y el Hilo Rojo
            </h2>
          </div>

          {/* Alerta de Última Hora */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#9e1b32]/30 via-[#14161d] to-[#14161d] border border-[#9e1b32] shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#f5b7c2] mb-2">
              <AlertTriangle className="w-4 h-4 text-[#d4af37]" />{' '}
              {selectedCase.act3Twist.headline}
            </div>
            <p className="text-sm sm:text-base text-gray-100 leading-relaxed">
              {selectedCase.act3Twist.description}
            </p>
          </div>

          {/* Tablero Interactivo de Hilo Rojo / Reconstrucción Cronológica */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#14161d] border border-[#d4af37]/40">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#d4af37]">
                  Tablero de Hilo Rojo: Ordena la Cronología del Crimen
                </h3>
                <p className="text-xs text-gray-400">
                  Coloca los 5 acontecimientos clave en orden cronológico exacto
                  (del primero al último) para comprobar vuestra reconstrucción.
                </p>
              </div>
              <button
                onClick={() => setTimelineChecked(true)}
                className="px-4 py-2 rounded-lg bg-[#d4af37]/20 border border-[#d4af37] text-xs font-bold text-[#d4af37] hover:bg-[#d4af37] hover:text-black transition"
              >
                Verificar secuencia
              </button>
            </div>

            <div className="space-y-2.5">
              {userTimelineOrder.map((ev, index) => {
                const isCorrectPos =
                  selectedCase.timelineEvents[index]?.id === ev.id;
                return (
                  <div
                    key={ev.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                      timelineChecked
                        ? isCorrectPos
                          ? 'bg-emerald-950/30 border-emerald-500/50'
                          : 'bg-red-950/30 border-red-500/50'
                        : 'bg-black/40 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#9e1b32] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-gray-200">
                        {ev.label}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => moveTimelineItem(index, -1)}
                        disabled={index === 0}
                        className="p-1.5 rounded bg-white/10 hover:bg-white/20 disabled:opacity-30 text-xs"
                        title="Subir"
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => moveTimelineItem(index, 1)}
                        disabled={index === userTimelineOrder.length - 1}
                        className="p-1.5 rounded bg-white/10 hover:bg-white/20 disabled:opacity-30 text-xs"
                        title="Bajar"
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <button
              onClick={() => setCurrentAct(2)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-white/10 text-xs text-gray-300"
            >
              ← Volver al Acto II
            </button>
            <button
              onClick={() => {
                setScreen('accusation');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#9e1b32] to-[#741123] border border-[#d4af37]/50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-2xl hover:brightness-110 transition"
            >
              <Scale className="w-4 h-4 text-[#d4af37]" /> Ir a la Hoja de
              Acusación Final
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // ==========================================================================
  // PANTALLA 4: HOJA DE ACUSACIÓN Y RESOLUCIÓN COMPLETA
  // ==========================================================================
  const renderAccusationAndResolution = () => {
    const score = calculateScore();
    const isCulpritRight = accusedCulprit === selectedCase.solution.culpritId;

    return (
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
        {!accusationSubmitted ? (
          <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/40 p-6 sm:p-8 shadow-2xl">
            <div className="text-center mb-6">
              <span className="text-xs uppercase tracking-widest text-[#d4af37] font-bold">
                Veredicto Final · {selectedCase.title}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3efe6] mt-1">
                Hoja Oficial de Acusación
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                Debatid en grupo o votad antes de abrir el sobre sellado con la
                solución oficial.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
                  1. ¿Quién cometió el asesinato?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedCase.characters.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setAccusedCulprit(c.id)}
                      className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                        accusedCulprit === c.id
                          ? 'bg-[#9e1b32]/30 border-[#d4af37] text-white'
                          : 'bg-black/40 border-white/10 text-gray-300 hover:border-white/30'
                      }`}
                    >
                      <UserCheck className="w-4 h-4 text-[#d4af37] shrink-0" />
                      <div>
                        <span className="block text-sm font-bold">
                          {c.name}
                        </span>
                        <span className="block text-[11px] text-gray-400">
                          {c.role}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
                  2. ¿Cuál fue el arma o método exacto del crimen?
                </label>
                <input
                  type="text"
                  value={accusedWeapon}
                  onChange={(e) => setAccusedWeapon(e.target.value)}
                  placeholder="Ej. Cianuro en el borde de la taza / Succinilcolina en el agua..."
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
                  3. ¿Cuál fue el móvil principal del asesino?
                </label>
                <textarea
                  rows={3}
                  value={accusedMotive}
                  onChange={(e) => setAccusedMotive(e.target.value)}
                  placeholder="Explica por qué tuvo que matar a la víctima esta noche..."
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-between">
                <button
                  onClick={() => setScreen('game')}
                  className="px-4 py-3 rounded-xl border border-white/15 text-xs text-gray-300"
                >
                  ← Revisar pistas antes de acusar
                </button>
                <button
                  disabled={!accusedCulprit}
                  onClick={() => {
                    audioEngine.playTone(660, 0.35);
                    setAccusationSubmitted(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b59024] text-[#0b0c10] font-bold text-sm disabled:opacity-40 shadow-xl"
                >
                  Presentar Acusación y Abrir la Verdad
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* RESOLUCIÓN OFICIAL SIN CABOS SUELTOS */
          <div className="space-y-6">
            <div
              className={`rounded-2xl border p-6 sm:p-8 text-center shadow-2xl ${
                isCulpritRight
                  ? 'bg-gradient-to-b from-emerald-950/50 to-[#14161d] border-emerald-500/50'
                  : 'bg-gradient-to-b from-[#9e1b32]/40 to-[#14161d] border-[#9e1b32]'
              }`}
            >
              <Award className="w-12 h-12 text-[#d4af37] mx-auto mb-3" />
              <span className="text-xs uppercase tracking-widest text-[#d4af37] font-bold">
                Caso Cerrado · Puntuación de Detectives: {score}%
              </span>
              <h2 className="font-serif text-3xl font-bold text-white mt-2 mb-2">
                {isCulpritRight
                  ? '¡Habeis desenmascarado al culpable!'
                  : 'El verdadero asesino escapó a vuestra sospecha...'}
              </h2>
              <p className="text-sm text-gray-300">
                El culpable real de <strong>{selectedCase.title}</strong> es{' '}
                <span className="text-[#d4af37] font-bold">
                  {selectedCase.solution.culpritName}
                </span>
                .
              </p>
            </div>

            <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/40 p-6 sm:p-8 space-y-5">
              <h3 className="font-serif text-xl font-bold text-[#d4af37] border-b border-white/10 pb-3">
                Reconstrucción Oficial de los Hechos
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <span className="block text-[11px] uppercase text-gray-400">
                    Arma / Método
                  </span>
                  <strong className="text-white">
                    {selectedCase.solution.weapon}
                  </strong>
                </div>
                <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <span className="block text-[11px] uppercase text-gray-400">
                    Móvil del Crimen
                  </span>
                  <strong className="text-white">
                    {selectedCase.solution.motive}
                  </strong>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-black/50 border-l-4 border-[#d4af37] text-sm text-gray-200 leading-relaxed">
                {selectedCase.solution.fullExplanation}
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-3">
                  Cronología Exacta Verificada
                </h4>
                <div className="space-y-2">
                  {selectedCase.timelineEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-start gap-3 text-xs sm:text-sm p-2.5 rounded-lg bg-white/5"
                    >
                      <span className="px-2 py-0.5 rounded bg-[#9e1b32] text-white font-mono font-bold shrink-0">
                        {ev.time}
                      </span>
                      <span className="text-gray-200">{ev.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-center">
                <button
                  onClick={() => setScreen('home')}
                  className="px-6 py-3 rounded-xl bg-[#d4af37] text-[#0b0c10] font-bold text-sm flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" /> Volver a la Biblioteca de
                  Casos
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ==========================================================================
  // RENDERIZADO PRINCIPAL
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#f3efe6] font-sans selection:bg-[#d4af37] selection:text-black">
      {renderHeader()}

      <main className="pb-16">
        {screen === 'home' && renderHome()}
        {screen === 'lobby' && renderLobby()}
        {screen === 'game' && renderGameBoard()}
        {screen === 'accusation' && renderAccusationAndResolution()}
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-gray-500">
        El Club del Misterio · Experiencia interactiva para cenas de
        investigación
      </footer>
    </div>
  );
}
