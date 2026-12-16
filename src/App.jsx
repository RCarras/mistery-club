import React, { useState, useEffect, useRef } from 'react';
import {
  Skull, Users, MapPin, Smartphone, Lock, Unlock, FileText,
  Clock, ShieldAlert, Volume2, VolumeX, ChevronRight, ChevronLeft,
  Eye, EyeOff, CheckCircle2, AlertTriangle, HelpCircle, Award,
  Search, MessageSquare, Image as ImageIcon, StickyNote, Voicemail,
  Sparkles, BookOpen, Compass, Flame, Snowflake, Moon, Share2,
  RotateCcw, UserCheck, Fingerprint, Scale, Info, Play, Pause,
  Heart, Trophy, Radio, Theater
} from 'lucide-react';

// ============================================================================
// ESTILOS DE RESPALDO NOIR (GARANTIZAN VISUALIZACIÓN EN VISOR Y EN VITE/REACT)
// ============================================================================
const FALLBACK_NOIR_CSS = `
  :root { color-scheme: dark; }
  html, body, #root {
    background-color: #0b0c10 !important;
    color: #f3efe6 !important;
    min-height: 100vh;
    margin: 0;
  }
  svg {
    display: inline-block;
    flex-shrink: 0;
  }
`;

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
      const baseFreq1 = theme === 'snow' ? 65.41 : theme === 'space' ? 48.99 : 55.0;
      const baseFreq2 = theme === 'snow' ? 98.0 : theme === 'space' ? 73.42 : 82.41;
      osc1.frequency.setValueAtTime(baseFreq1, this.ctx.currentTime);
      osc2.frequency.setValueAtTime(baseFreq2, this.ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(theme === 'space' ? 150 : 180, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 2.5);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start();
      osc2.start();
      this.nodes.push(osc1, osc2, gain, filter);

      // Pulso sutil de reloj / latido / sonar espacial cada 2.2 segundos
      this.interval = setInterval(() => {
        if (!this.isPlaying || !this.ctx) return;
        const now = this.ctx.currentTime;
        const tickOsc = this.ctx.createOscillator();
        const tickGain = this.ctx.createGain();
        tickOsc.type = 'sine';
        const pulseFreq = theme === 'heartbeat' ? 75 : theme === 'space' ? 620 : 420;
        tickOsc.frequency.setValueAtTime(pulseFreq, now);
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
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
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
// BASE DE DATOS DE LOS 6 CASOS COMPLETOS (4 DE GRUPO + 2 DE PAREJA)
// ============================================================================
const CASES_DATA = [
  // --------------------------------------------------------------------------
  // CASO 01: LA HERENCIA DEL PAZO (RÍAS BAIXAS) - MODO GRUPO (+2 JUGADORES)
  // --------------------------------------------------------------------------
  {
    id: 'pazo',
    mode: 'group',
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
    pinHint: 'Revisa el año de fundación grabado en la etiqueta de la botella de Albariño Reserva o el escudo de la bodega en el Acto I.',
    prologue: `Viernes, 23 de octubre. La lluvia golpea los ventanales de piedra del Pazo de Santa Cruz, propiedad de Don Aurelio Souto (74 años), patriarca del imperio vitivinícola Bodegas Souto. Don Aurelio ha reunido a cinco personas clave de su círculo íntimo para anunciar una decisión irrevocable: el lunes firmará un nuevo testamento vendiendo el pazo y las bodegas a un fondo extranjero, dejando a todos sin herencia. Tras la cena, a las 23:15, el propio Don Aurelio prepara la tradicional queimada en el salón principal. Todos beben del mismo cazo de barro. A las 23:32, Don Aurelio se desploma fulminado frente a la chimenea. Nadie más presenta síntomas.`,
    characters: [
      {
        id: 'c1_1',
        name: 'Clara Souto',
        role: 'Hija mayor y Directora Financiera',
        age: 44,
        wardrobe: 'Blazer oscuro elegante, pañuelo de seda y copa de vino.',
        publicBio: 'Lleva 15 años gestionando las cuentas de la bodega. Su padre la acusaba de frenar la expansión internacional.',
        alibi: 'De 23:05 a 23:14 estuve en el despacho revisando los contratos de venta antes de bajar al salón para el conjuro de la queimada. A las 23:15 estaba junto a la chimenea.',
        secret: 'Desviaste 180.000 € de la bodega en agosto para cubrir las deudas de juego de tu marido, pero tu padre aún NO lo sabía (iba a descubrirlo el lunes con la auditoría). Por eso querías frenar la venta, pero NO lo mataste.',
        knowsAboutOthers: [
          'Viste a Mateo (el enólogo) salir apresuradamente del invernadero a las 22:50 guardándose unos guantes de látex en el bolsillo.',
          'Sabes que Sofía (la segunda esposa) estuvo llamando a un abogado de divorcios toda la tarde.'
        ],
        objectives: {
          act1: 'Oculta el desfalco financiero y averigua quién tenía acceso al bar de licores.',
          act2: 'Explica por qué había transferencias sin justificar en tu ordenador sin admitir el desfalco.',
          act3: 'Demuestra cómo el veneno llegó solo a la taza de tu padre si todos bebieron de la misma olla.'
        }
      },
      {
        id: 'c1_2',
        name: 'Mateo Bermúdez',
        role: 'Enólogo Jefe de Bodegas Souto',
        age: 39,
        wardrobe: 'Camisa de cuadros bajo jersey de punto fino, aspecto de campo.',
        publicBio: 'Ahijado profesional de Don Aurelio. Creador del Albariño premiado de la casa.',
        alibi: 'A las 22:50 fui al invernadero a revisar unas cepas experimentales. A las 23:02 bajé a la bodega subterránea a subir dos botellas de orujo blanco para la queimada y las dejé en la barra a las 23:10.',
        secret: 'Cultivas en secreto en el invernadero plantas de Acónito ("Matalobos") para elaborar un pesticida ecológico experimental para las viñas. Además, tienes un romance secreto con Sofía, la joven esposa de Don Aurelio.',
        knowsAboutOthers: [
          'Cuando subiste de la bodega a las 23:10, viste a Javier (el médico) solo junto a la bandeja de las tazas de barro de la queimada.',
          'Escuchaste a Don Aurelio discutir a gritos con Rodrigo (el abogado) sobre un documento falsificado hace 20 años.'
        ],
        objectives: {
          act1: 'Niega cualquier relación con plantas tóxicas si alguien menciona el invernadero.',
          act2: 'Oculta tu romance con Sofía ante todos.',
          act3: 'Aclara que el Acónito tarda 45 minutos en hacer efecto, mientras que Don Aurelio murió en 15 minutos.'
        }
      },
      {
        id: 'c1_3',
        name: 'Dr. Javier Valdés',
        role: 'Médico personal y amigo de la familia',
        age: 58,
        wardrobe: 'Traje de tweed o americana con gafas de lectura.',
        publicBio: 'Médico internista en Pontevedra y compañero de caza de Don Aurelio desde hace 30 años.',
        alibi: 'Tras la cena (22:45) salí al porche a fumar un puro. Entré al salón a las 23:08, me acerqué a la mesa de las tazas para elegir una sin grietas y esperé a que Aurelio sirviera.',
        secret: 'Hace seis meses cometiste una negligencia médica grave en una clínica privada; Don Aurelio pagó 90.000 € de silencio a la familia afectada y guardaba los recibos en su caja fuerte para tenerte bajo su control.',
        knowsAboutOthers: [
          'Como médico, sabes que los síntomas de Aurelio (parálisis fulminante y olor a almendras amargas) son de Cianuro Potásico, NO de ninguna planta.',
          'Viste a Berta (el ama de llaves) limpiar con lejía un paño en la cocina a las 23:20, antes incluso de que Aurelio muriera.'
        ],
        objectives: {
          act1: 'Aporta los datos médicos iniciales sin revelar que reconociste el cianuro al instante.',
          act2: 'Justifica por qué estabas junto a las tazas a las 23:08.',
          act3: 'Ayuda a reconstruir el momento exacto de la ingestión.'
        }
      },
      {
        id: 'c1_4',
        name: 'Sofía Méndez',
        role: 'Segunda esposa de Don Aurelio',
        age: 34,
        wardrobe: 'Vestido negro sofisticado, joyas discretas, labios rojos.',
        publicBio: 'Ex-galerista de arte casada con Don Aurelio hace 4 años tras enviudar él.',
        alibi: 'De 22:50 a 23:12 estuve en mi dormitorio del piso superior retocándome y hablando por teléfono con mi hermana en Madrid. Bajé justo cuando empezaba el conjuro.',
        secret: 'Estabas planeando pedir el divorcio el lunes y tenías una aventura con Mateo, el enólogo. Sin embargo, Don Aurelio te había prometido dejarte en usufructo la casa de Madrid si no te divorciabas antes de fin de año.',
        knowsAboutOthers: [
          'Desde la escalera a las 23:12 viste a Clara salir del despacho de Aurelio con cara de pánico guardando un sobre amarillo.',
          'Sabes que Berta, el ama de llaves, odiaba a Don Aurelio porque él se negó a pagar el tratamiento médico de su hermano.'
        ],
        objectives: {
          act1: 'Mantén la imagen de esposa doliente y discreta.',
          act2: 'Explica los mensajes cariñosos de tu móvil sin delatar a Mateo.',
          act3: 'Desenmascara quién manipuló la taza específica de tu marido.'
        }
      },
      {
        id: 'c1_5',
        name: 'Rodrigo Santamaría',
        role: 'Abogado y albacea testamentario',
        age: 51,
        wardrobe: 'Traje oscuro, corbata burdeos, reloj clásico.',
        publicBio: 'Notario y asesor legal de la familia Souto desde hace dos décadas.',
        alibi: 'A las 22:55 fui al baño de cortesía del pasillo oeste y luego salí al jardín lateral para tener cobertura y enviar un correo urgente de mi bufete. Volví al salón a las 23:14.',
        secret: 'Eres el verdadero culpable, pero debes ocultarlo con inteligencia. Don Aurelio descubrió ayer que en 2006 falsificaste la firma de su difunto padre para quedarte con tres parcelas de viñedo que luego vendiste por 600.000 €. Iba a denunciarte al Colegio de Abogados el lunes. A las 23:06 entraste al salón vacío, impregnaste el borde interior de la taza de barro marcada con la inicial "A" (la única que usaba Don Aurelio) con cianuro líquido que obtuviste de un taller de joyería del que eres socio, y luego saliste al jardín.',
        knowsAboutOthers: [
          'Sabes que Clara tiene un agujero contable en la empresa porque revisaste los libros para la venta.',
          'Viste a Berta entrar al despacho de Aurelio con la bandeja del café a las 22:30.'
        ],
        objectives: {
          act1: 'Desvía la atención hacia Mateo (el enólogo) y las plantas tóxicas de su invernadero.',
          act2: 'Usa el secreto financiero de Clara para que todos sospechen de la hija.',
          act3: 'Intenta convencer a todos de que el veneno estaba en el orujo y no en la taza.'
        }
      },
      {
        id: 'c1_6',
        name: 'Berta Lema',
        role: 'Ama de llaves del Pazo',
        age: 62,
        wardrobe: 'Ropa sobria oscura, delantal o rebeca de punto, llaves antiguas.',
        publicBio: 'Lleva 35 años sirviendo en el Pazo. Conoce cada pasadizo y costumbre de la casa.',
        alibi: 'De 22:45 a 23:10 estuve en la cocina fregando los platos de la cena y preparando las 6 tazas de barro de la queimada en una bandeja. A las 23:05 dejé la bandeja en el salón y volví a la cocina a por el azúcar.',
        secret: 'El año pasado robaste dos botellas de Albariño histórico de 1978 de la bodega privada (valoradas en 4.000 €) y las vendiste a un coleccionista para pagar la operación de cadera de tu hermano. Don Aurelio se dio cuenta hace dos días, pero sorprendentemente te dijo hoy que te perdonaba.',
        knowsAboutOthers: [
          'Tú colocaste las 6 tazas en la bandeja a las 23:05: la taza con el asa tallada con una "A" era EXCLUSIVAMENTE la de Don Aurelio. Nadie más la usaba nunca.',
          'A las 23:07, al asomarte desde el office, viste a Rodrigo (el abogado) inclinarse sobre la bandeja de las tazas antes de salir al jardín.'
        ],
        objectives: {
          act1: 'Oculta el robo de las botellas antiguas de la bodega.',
          act2: 'Revela poco a poco la costumbre sagrada de Don Aurelio con su taza personal.',
          act3: 'Conecta lo que viste a las 23:07 con las pruebas forenses.'
        }
      }
    ],
    crimeSceneRooms: [
      {
        id: 'salon',
        name: 'Salón de la Chimenea',
        clueTitle: 'La olla y las 6 tazas de barro',
        detail: 'La olla de barro de la queimada aún contiene restos de aguardiente quemado. Se analizaron las 6 tazas: 5 están limpias, pero la taza con el asa marcada con la letra "A" presenta un residuo cristalino blanquecino en el borde superior.'
      },
      {
        id: 'despacho',
        name: 'Despacho del Patriarca',
        clueTitle: 'Borrador del Testamento y Caja Fuerte',
        detail: 'Sobre la mesa hay una carpeta roja titulada "AUDITORÍA Y DENUNCIA COLEGIO DE ABOGADOS - LUNES 26". La caja fuerte está cerrada con llave, pero en la papelera hay una carta rasgada dirigida al Decano del Colegio de Abogados de Pontevedra.'
      },
      {
        id: 'invernadero',
        name: 'Invernadero Botánico',
        clueTitle: 'Macetas de Acónito y Guantes',
        detail: 'En la mesa de cultivo de Mateo hay tres macetas etiquetadas "Aconitum napellus (Matalobos)" y un cuaderno de notas: "Tasa de absorción lenta: inicio de síntomas tras 45-60 min de ingesta".'
      },
      {
        id: 'bodega',
        name: 'Bodega Subterránea',
        clueTitle: 'Barricas de 1894 y Orujo',
        detail: 'En la piedra angular de la bodega figura la inscripción: "BODEGAS SOUTO · FUNDADA EN 1894". La garrafa de aguardiente usada en la queimada está intacta y libre de tóxicos.'
      },
      {
        id: 'cocina',
        name: 'Cocina y Office',
        clueTitle: 'Registro de servicio',
        detail: 'La bandeja de la queimada salió de la cocina a las 23:05 con las 6 tazas boca abajo. Solo Don Aurelio daba la vuelta a su taza marcada con la "A" antes de servirse.'
      }
    ],
    act1Clues: [
      {
        id: 'p1_1',
        type: 'Informe Forense Preliminar',
        title: 'Hora y causa inicial del fallecimiento',
        content: 'Hora de la muerte: 23:32. Don Aurelio bebió el primer sorbo de queimada a las 23:17. A las 23:29 sufrió espasmos violentos, olor característico a almendras amargas en el aliento y parada cardiorrespiratoria en menos de 3 minutos. El líquido de la olla común NO contiene veneno.'
      },
      {
        id: 'p1_2',
        type: 'Objeto de la Escena',
        title: 'Etiqueta conmemorativa Bodegas Souto',
        content: 'En la mesa del salón reposa una botella de edición especial con el sello grabado en oro: "Bodegas Souto — Tradición desde 1894". Don Aurelio usaba ese mismo año como clave en todos sus dispositivos.'
      },
      {
        id: 'p1_3',
        type: 'Registro de Seguridad',
        title: 'Sensor de puertas del Pazo',
        content: '22:46 Puerta Porche (Javier) · 22:50 Puerta Invernadero (Mateo) · 23:05 Puerta Cocina-Salón (Berta) · 23:06 Pasillo Oeste-Salón (Rodrigo) · 23:08 Puerta Porche-Salón (Javier) · 23:12 Escalera Principal (Sofía) · 23:14 Despacho-Salón (Clara).'
      },
      {
        id: 'p1_4',
        type: 'Documento',
        title: 'Nota manuscrita en la agenda de Aurelio',
        content: '"Lunes 9:00h: Cita con el Decano en Pontevedra. Se acabó encubrir firmas falsas de hace veinte años. Que devuelva hasta el último céntimo de las parcelas de O Salnés."'
      }
    ],
    victimPhone: {
      owner: 'Don Aurelio Souto',
      wallpaperText: 'Bodegas Souto · 1894',
      chats: [
        {
          sender: 'Rodrigo (Abogado)',
          time: '21:40',
          messages: [
            { from: 'victim', text: 'Rodrigo, he encontrado las escrituras originales de 2006 en el archivo de mi padre. La firma es falsa.', time: '21:35' },
            { from: 'other', text: 'Aurelio, por favor, no hagas una locura. Podemos arreglarlo antes de que lo presentes el lunes.', time: '21:38' },
            { from: 'victim', text: 'El lunes a las 9 estaré en el Colegio de Abogados. Disfruta de la cena.', time: '21:40' }
          ]
        },
        {
          sender: 'Berta (Ama de llaves)',
          time: '19:15',
          messages: [
            { from: 'victim', text: 'Berta, sé lo de las botellas de 1978. No te preocupes, sé que fue por tu hermano. Queda entre nosotros.', time: '19:10' },
            { from: 'other', text: 'Gracias señor Aurelio, Dios se lo pague. Esta noche le preparo su taza especial para la queimada.', time: '19:15' }
          ]
        },
        {
          sender: 'Clara (Hija)',
          time: '20:05',
          messages: [
            { from: 'other', text: 'Papá, dame hasta el miércoles antes de entregar la contabilidad al fondo comprador.', time: '20:02' },
            { from: 'victim', text: 'El lunes firmo, Clara. Si hay algo raro en los números lo sabré entonces.', time: '20:05' }
          ]
        }
      ],
      photos: [
        {
          title: 'Escritura 2006 escaneada',
          caption: 'Foto tomada a las 18:30 de una escritura de compraventa de viñedos con una firma rodeada en rojo y el sello de la notaría de Rodrigo Santamaría.'
        },
        {
          title: 'Taza de barro marcada con "A"',
          caption: 'Foto de la taza artesanal que solo usaba Don Aurelio en las queimadas familiares.'
        }
      ],
      notes: [
        {
          title: 'Para el lunes',
          content: '1. Denunciar a Rodrigo Santamaría.\n2. Revisar por qué falta liquidez en la cuenta B de Clara.\n3. Cambiar el testamento: dejar el Pazo a una fundación enológica y la casa de Madrid a Sofía.'
        }
      ],
      voicemail: {
        from: 'Laboratorio Agrícola Pontevedra',
        duration: '0:24',
        transcript: '"Don Aurelio, soy el perito. Confirmado: la firma de su padre en la cesión de parcelas de 2006 a favor de la sociedad pantalla de Rodrigo Santamaría es una falsificación burda. Tiene usted el caso ganado."'
      }
    },
    act2Clues: [
      {
        id: 'p2_1',
        type: 'Análisis Toxicológico',
        title: 'Resultado del residuo de la taza "A"',
        content: 'El polvo hallado en el borde de la taza "A" es Cianuro de Potasio puro (sal utilizada en galvanoplastia y talleres de joyería). Actúa en 10-15 minutos por contacto mucoso/ingestión. Descarta totalmente el Acónito de Mateo (que requiere 45-60 min).'
      },
      {
        id: 'p2_2',
        type: 'Registro Mercantil',
        title: 'Participaciones societarias de Rodrigo Santamaría',
        content: 'El abogado Rodrigo Santamaría figura como administrador único de "Orfebrería Atlántica S.L.", un taller de joyería industrial en Vigo con licencia para adquirir cianuro potásico para baños de plata.'
      }
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: Hallazgo en el jardín lateral del Pazo',
      description: 'La Guardia Civil ha encontrado entre los setos del jardín lateral (donde Rodrigo afirmó salir a hacer una llamada a las 23:08) un pequeño vial de cristal vacío con restos de cianuro potásico y un guante de nitrilo derecho con huellas parciales.'
    },
    timelineEvents: [
      { id: 't1', time: '21:40', label: 'Aurelio confirma por WhatsApp que denunciará el lunes la firma falsa de 2006.' },
      { id: 't2', time: '23:05', label: 'Berta deja la bandeja con las 6 tazas limpias en el salón y vuelve a la cocina.' },
      { id: 't3', time: '23:06', label: 'El culpable entra solo al salón e impregna el borde de la taza personal "A" con cianuro.' },
      { id: 't4', time: '23:08', label: 'El culpable sale al jardín lateral para deshacerse del vial entre los setos.' },
      { id: 't5', time: '23:17', label: 'Don Aurelio bebe de su taza "A"; los demás beben de sus tazas limpias.' }
    ],
    solution: {
      culpritId: 'c1_5',
      culpritName: 'Rodrigo Santamaría (El Abogado)',
      weapon: 'Cianuro de Potasio impregnado en el borde de la taza personal "A"',
      motive: 'Evitar que Don Aurelio lo denunciara el lunes por falsificar la firma de su padre en 2006 para robarle tres parcelas de viñedo.',
      fullExplanation: `Rodrigo Santamaría estaba acorralado: a las 21:40 Don Aurelio le confirmó por WhatsApp que tenía las pruebas periciales de la falsificación de 2006 y que el lunes a las 9:00 lo denunciaría al Colegio de Abogados, lo que supondría su inhabilitación y cárcel. Sabiendo que tras la cena se celebraría la queimada y que Aurelio siempre bebía exclusivamente de su taza marcada con la letra "A", Rodrigo aprovechó el hueco entre las 23:05 (cuando Berta dejó la bandeja) y las 23:08 (cuando entró el Dr. Valdés) para entrar desde el pasillo oeste, aplicar cianuro potásico (obtenido de su taller de joyería en Vigo) en el borde de la taza "A", y salir al jardín lateral a arrojar el vial. Todos bebieron de la misma olla limpia, por lo que solo Aurelio murió.`
    }
  },

  // --------------------------------------------------------------------------
  // CASO 02: LA ÚLTIMA STORY (MADRID) - MODO GRUPO (+2 JUGADORES)
  // --------------------------------------------------------------------------
  {
    id: 'story',
    mode: 'group',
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
    pinHint: 'El cumpleaños de su perro Pomerania ("Toby") o la fecha de lanzamiento de su marca de cosmética que aparece en su biografía/cartel del salón: 24 de agosto (2408).',
    prologue: `Sábado, 14 de noviembre. Valeria Vane (28 años), la influencer de estilo de vida más influyente de España con 2,4 millones de seguidores, celebra una cena exclusiva en su ático de la calle Velázquez (Madrid) para presentar su nueva línea cosmética "VANE2408". A las 22:15 Valeria se retira a su dormitorio alegando una fuerte migraña. A las 23:30 se publica en su cuenta oficial de Instagram una Story en vídeo donde se la ve brindando de espaldas en la terraza. Sin embargo, a las 23:45 su representante entra en el dormitorio y la encuentra muerta en la cama. El forense determina que llevaba muerta desde las 22:30. Alguien publicó esa story una hora después de asesinarla.`,
    characters: [
      {
        id: 'c2_1',
        name: 'Hugo Ferrer',
        role: 'Representante y Socio Comercial',
        age: 35,
        wardrobe: 'Total black moderno, zapatillas de diseño, móvil siempre en la mano.',
        publicBio: 'Descubrió a Valeria hace 6 años y gestiona todos sus contratos publicitarios.',
        alibi: 'De 22:20 a 23:25 estuve en el salón negociando por teléfono con el director de marketing de una marca de lujo y tomando copas con los demás. A las 23:45 subí a despertarla y la encontré muerta.',
        secret: 'Llevas meses inflando las métricas de las campañas y quedándote un 15% extra de comisiones ocultas (unos 110.000 €). Valeria había contratado a un auditor externo para revisar los contratos el lunes.',
        knowsAboutOthers: [
          'Sabes que Valeria iba a anunciar mañana en directo que rompía su relación con Lucas (su novio) porque descubrió una infidelidad.',
          'Viste a Nora (la editora de vídeo) salir del dormitorio de Valeria a las 23:28 con el aro de luz apagado.'
        ],
        objectives: {
          act1: 'Evita que se hable de auditorías o contratos.',
          act2: 'Explica por qué tenías acceso a las claves de Instagram de Valeria (por trabajo), pero demuestra que no subiste la story.',
          act3: 'Ayuda a descubrir quién grabó el vídeo falso de la terraza.'
        }
      },
      {
        id: 'c2_2',
        name: 'Lucas Mendoza',
        role: 'Novio oficial y Piloto de automovilismo',
        age: 30,
        wardrobe: 'Chaqueta de cuero o polo ajustado, reloj deportivo.',
        publicBio: 'Pareja mediática de Valeria desde hace dos años. Juntos facturaban campañas de pareja.',
        alibi: 'A las 22:25 bajé al garaje del edificio a recoger unas cajas de champán del maletero de mi coche. Tardé 20 minutos porque me entretuve hablando con el portero. Subí a las 22:45.',
        secret: 'Estabas engañando a Valeria con Claudia (su mejor amiga y estilista). Valeria os pilló ayer en unos mensajes y te dijo que mañana te humillaría públicamente en un directo de Instagram, arruinando tus patrocinios.',
        knowsAboutOthers: [
          'Cuando subiste del garaje a las 22:45, viste a Elena (la fundadora de la firma cosmética) guardando un frasco gotero en su bolso en el pasillo.',
          'Sabes que Valeria tomaba unas gotas fuertes para la migraña que guardaba en su mesilla.'
        ],
        objectives: {
          act1: 'Finge ser el novio perfecto y devastado.',
          act2: 'Oculta tu relación con Claudia hasta que sea imposible negarla.',
          act3: 'Confirma tu coartada con el registro del ascensor del garaje.'
        }
      },
      {
        id: 'c2_3',
        name: 'Claudia Reyes',
        role: 'Estilista y Mejor Amiga',
        age: 27,
        wardrobe: 'Look muy trendy, gafas de sol en la cabeza, accesorios llamativos.',
        publicBio: 'Inseparable de Valeria desde el instituto. Diseña todos sus estilismos.',
        alibi: 'De 22:20 a 22:50 estuve en el vestidor preparando los 4 cambios de ropa para la sesión de fotos de mañana. Luego salí a la terraza a fumar con Marcos.',
        secret: 'Eres la amante de Lucas desde hace cuatro meses. Además, esta tarde robaste de su vestidor un bolso Hermès edición limitada para venderlo porque estás arruinada por culpa de tus compras compulsivas.',
        knowsAboutOthers: [
          'Sabes que la mujer que sale de espaldas en la Story de las 23:30 NO es Valeria: lleva el vestido rojo que tú misma dejaste en el burro del vestidor a las 22:15, y además tiene un lunar en el hombro izquierdo que Valeria no tenía.',
          'Viste a Marcos (el fotógrafo) discutir muy tenso con Valeria antes de la cena.'
        ],
        objectives: {
          act1: 'No menciones el vestido rojo ni el bolso robado.',
          act2: 'Cuando salga la Story de las 23:30, fíjate bien en los detalles físicos del vídeo.',
          act3: 'Señala que quien grabó la Story quería simular que Valeria seguía viva a las 23:30.'
        }
      },
      {
        id: 'c2_4',
        name: 'Elena Navarro',
        role: 'Química y Socia del Laboratorio Cosmético',
        age: 41,
        wardrobe: 'Traje sastre impecable, aspecto profesional y sereno.',
        publicBio: 'Directora del laboratorio que fabrica la línea "VANE2408".',
        alibi: 'Estuve en la terraza principal hablando con los invitados de 22:15 a 22:40. A las 22:40 entré al baño de invitados y luego me quedé en el salón.',
        secret: 'Eres la asesina. La fórmula estrella de la crema "VANE2408" contenía un compuesto no homologado que causó quemaduras químicas graves a tres voluntarias en las pruebas clínicas. Valeria lo descubrió ayer y te dio un ultimátum: hoy mismo confesaría todo a Sanidad y a la prensa, lo que significaba tu ruina y prisión. A las 22:22 entraste en su dormitorio con la excusa de llevarle una infusión relajante y vertiste una dosis letal de succinilcolina (relajante muscular hospitalario sin rastro evidente) en su vaso de agua de la mesilla.',
        knowsAboutOthers: [
          'Sabes que Nora (la editora) tiene una complexión física idéntica a la de Valeria y suele hacerle de doble de luces.',
          'Viste a Hugo nervioso mirando hojas de cálculo en su iPad toda la noche.'
        ],
        objectives: {
          act1: 'Muéstrate colaborativa y ofrece explicaciones técnicas sobre las cremas.',
          act2: 'Intenta que las sospechas recaigan sobre Nora (quien subió la Story falsa) o sobre Lucas.',
          act3: 'Niega haber entrado al dormitorio a las 22:22.'
        }
      },
      {
        id: 'c2_5',
        name: 'Nora Soler',
        role: 'Community Manager y Editora de Vídeo',
        age: 25,
        wardrobe: 'Estilo casual urbano, sudadera oversize o top moderno, auriculares al cuello.',
        publicBio: 'Se encarga de grabar, editar y programar todo el contenido de Valeria.',
        alibi: 'De 22:20 a 23:35 estuve en la sala de edición del ático montando los vídeos del evento. A las 23:30 publiqué la Story que Valeria me dejó programada.',
        secret: '¡FUI YO QUIEN GRABÓ Y SUBIÓ LA STORY FALSA A LAS 23:30, PERO NO LA MATÉ! Entré al dormitorio a las 23:20 para pedirle aprobación de un reel y la encontré muerta en la cama. Entré en pánico porque yo le había comprado ilegalmente esa tarde unas pastillas ansiolíticas sin receta en el mercado negro y pensé que había muerto por mi culpa. Me puse su vestido rojo, grabé una story de espaldas en la terraza a las 23:30 para ganar tiempo y que pareciera que seguía viva mientras yo borraba nuestros chats.',
        knowsAboutOthers: [
          'Cuando entraste al dormitorio a las 23:20, el vaso de agua de la mesilla estaba vacío y olía ligeramente a compuesto químico.',
          'Sabes que Valeria tenía un chat oculto con una abogada sobre el laboratorio de Elena.'
        ],
        objectives: {
          act1: 'Defiende que la Story de las 23:30 es real y que Valeria estaba viva.',
          act2: 'Cuando se descubra que llevabas su vestido rojo, confiesa por qué fingiste la Story, pero demuestra que ya estaba muerta.',
          act3: 'Ayuda a señalar quién tuvo acceso al dormitorio entre las 22:15 y las 22:30.'
        }
      },
      {
        id: 'c2_6',
        name: 'Marcos Gil',
        role: 'Fotógrafo y Ex-pareja de Valeria',
        age: 33,
        wardrobe: 'Camiseta negra básica, camisa abierta, estilo artístico.',
        publicBio: 'Su primer novio y fotógrafo principal de todas sus campañas.',
        alibi: 'De 22:15 a 22:45 estuve en la terraza trasera fumando y revisando las tarjetas SD de mi cámara. Luego charlé con Claudia.',
        secret: 'Todavía estás enamorado de Valeria y guardabas fotos íntimas suyas en tu disco duro que ella te exigió borrar hoy mismo bajo amenaza de demandarte. Discutisteis antes de la cena, pero jamás le harías daño.',
        knowsAboutOthers: [
          'Desde la terraza trasera (que conecta con el ventanal del dormitorio) viste a las 22:23 a una mujer con traje sastre oscuro (Elena) salir rápidamente del dormitorio de Valeria.',
          'Sabes que Lucas y Claudia llevaban semanas comportándose de forma extraña.'
        ],
        objectives: {
          act1: 'Oculta el motivo de tu discusión previa a la cena.',
          act2: 'Aporta el dato crucial de la persona con traje sastre que viste a las 22:23.',
          act3: 'Confirma mediante los metadatos EXIF la hora real de las fotos de la noche.'
        }
      }
    ],
    crimeSceneRooms: [
      {
        id: 'dormitorio',
        name: 'Dormitorio Principal',
        clueTitle: 'Vaso de agua y frasco de migraleve',
        detail: 'Valeria yace sobre la cama. En la mesilla hay un vaso de agua vacío con un ligero halo aceitoso en el fondo y una taza de infusión de tila sin tocar.'
      },
      {
        id: 'vestidor',
        name: 'Vestidor y Sala de Edición',
        clueTitle: 'El vestido rojo y un lunar',
        detail: 'En el burro de ropa falta un vestido rojo satinado. En el ordenador de Nora hay un archivo borrado recientemente llamado "story_doble_toma2.mp4".'
      },
      {
        id: 'terraza',
        name: 'Terraza del Ático',
        clueTitle: 'Ángulo de grabación de la Story',
        detail: 'La terraza trasera conecta directamente mediante un ventanal con el dormitorio principal. Desde aquí se tiene visión directa de quien entra y sale de la habitación.'
      },
      {
        id: 'salon_atico',
        name: 'Salón Showroom VANE2408',
        clueTitle: 'Cartel luminoso de lanzamiento',
        detail: 'Un neón preside el salón con el lema de la marca y la fecha de nacimiento de su mascota/lanzamiento: "VANE · 2408".'
      }
    ],
    act1Clues: [
      {
        id: 'p2_1_1',
        type: 'Informe Forense',
        title: 'Data de la muerte y rigidez cadavérica',
        content: 'Hora estimada del fallecimiento: entre las 22:25 y las 22:35. Esto hace físicamente imposible que Valeria grabara la Story de Instagram publicada a las 23:30.'
      },
      {
        id: 'p2_1_2',
        type: 'Captura de Pantalla',
        title: 'La Última Story (23:30)',
        content: 'Vídeo de 6 segundos grabado desde atrás en la terraza: una mujer con melena castaña y vestido rojo brinda hacia el skyline de Madrid. Se aprecia un pequeño lunar oscuro en su omóplato izquierdo.'
      },
      {
        id: 'p2_1_3',
        type: 'Registro de Domótica',
        title: 'Apertura de puertas inteligentes del ático',
        content: '22:15 Puerta Dormitorio (Valeria entra) · 22:22 Puerta Dormitorio (Apertura desde pasillo) · 22:24 Puerta Dormitorio (Cierre) · 22:25 Ascensor Garaje (Lucas) · 23:20 Puerta Dormitorio (Apertura desde pasillo).'
      },
      {
        id: 'p2_1_4',
        type: 'Objeto',
        title: 'Tarjeta de invitación VIP',
        content: 'En la invitación impresa sobre la mesa aparece el código de acceso WiFi y el aniversario de la marca: "2408".'
      }
    ],
    victimPhone: {
      owner: 'Valeria Vane',
      wallpaperText: 'VANE2408 · Madrid',
      chats: [
        {
          sender: 'Elena (Laboratorio)',
          time: '20:15',
          messages: [
            { from: 'victim', text: 'Elena, tengo los informes médicos de las tres chicas con quemaduras por el lote 4 de VANE2408. Mañana lo hago público.', time: '20:10' },
            { from: 'other', text: 'Valeria, por favor, si haces eso me meten en la cárcel y cierran el laboratorio. Déjame explicártelo esta noche en privado.', time: '20:15' }
          ]
        },
        {
          sender: 'Lucas (Novio)',
          time: '19:40',
          messages: [
            { from: 'victim', text: 'He visto los mensajes con Claudia. No montes un espectáculo en la cena, mañana anunciamos la ruptura.', time: '19:40' }
          ]
        },
        {
          sender: 'Nora (Editora)',
          time: '21:50',
          messages: [
            { from: 'other', text: 'Ya te he dejado lo que me pediste en el bolso, tómate solo media.', time: '21:50' }
          ]
        }
      ],
      photos: [
        {
          title: 'Informe Clínico Quemaduras Lote 4',
          caption: 'Fotografía de un documento confidencial del Hospital La Paz vinculando la crema VANE2408 con lesiones dérmicas graves.'
        }
      ],
      notes: [
        {
          title: 'Guion Directo Domingo 12:00h',
          content: '1. Pedir perdón a mis seguidores y retirar toda la línea VANE2408 del mercado por negligencia del laboratorio de Elena Navarro.\n2. Comunicar mi ruptura con Lucas.'
        }
      ],
      voicemail: {
        from: 'Despacho Garrigues - Abogada',
        duration: '0:19',
        transcript: '"Valeria, soy Sofía de penal. Con las pruebas que me has enviado contra Elena Navarro, mañana mismo presentamos la denuncia por delito contra la salud pública. Ten mucho cuidado esta noche."'
      }
    },
    act2Clues: [
      {
        id: 'p2_2_1',
        type: 'Toxicología Avanzada',
        title: 'Sustancia hallada en el vaso de agua',
        content: 'Se detecta Succinilcolina (bloqueante neuromuscular de uso clínico/farmacéutico) disuelta en el agua. Provoca parálisis respiratoria silenciosa en 3 minutos sin dejar convulsiones.'
      },
      {
        id: 'p2_2_2',
        type: 'Registro de Acceso',
        title: 'Inventario del Laboratorio de Elena Navarro',
        content: 'Elena Navarro tiene acceso directo a reactivos químicos y relajantes musculares en su centro de I+D farmacéutico en Alcobendas.'
      }
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: Revelación sobre la Story de las 23:30',
      description: 'La policía confirma que Nora Soler (la editora) tiene un lunar idéntico en el omóplato izquierdo y grabó la Story falsa a las 23:30 para encubrir que le había conseguido ansiolíticos sin receta a Valeria. Sin embargo, a las 23:20 Valeria ya llevaba casi una hora muerta.'
    },
    timelineEvents: [
      { id: 's1', time: '20:10', label: 'Valeria advierte a Elena Navarro que mañana hará públicas las quemaduras de la crema.' },
      { id: 's2', time: '22:15', label: 'Valeria entra en su dormitorio con migraña.' },
      { id: 's3', time: '22:22', label: 'La asesina entra al dormitorio y vierte succinilcolina en el vaso de agua de la mesilla.' },
      { id: 's4', time: '22:30', label: 'Valeria bebe agua y fallece por parada respiratoria.' },
      { id: 's5', time: '23:30', label: 'Nora encuentra el cuerpo y graba una Story falsa haciéndose pasar por Valeria.' }
    ],
    solution: {
      culpritId: 'c2_4',
      culpritName: 'Elena Navarro (Socia del Laboratorio)',
      weapon: 'Succinilcolina disuelta en el vaso de agua de la mesilla',
      motive: 'Evitar que Valeria denunciara al día siguiente los efectos tóxicos ocultos de la línea cosmética VANE2408, lo que habría supuesto su ruina y cárcel.',
      fullExplanation: `Aunque Nora Soler complicó la investigación al grabar la Story falsa a las 23:30 para ocultar su trapicheo de ansiolíticos, Valeria ya había muerto a las 22:30. La única persona que entró en el dormitorio entre las 22:15 y las 22:30 (registrado por la cerradura inteligente a las 22:22 y vista por Marcos desde la terraza trasera) fue Elena Navarro. Sabiendo que Valeria tenía migraña y bebería agua de su mesilla, Elena vertió succinilcolina obtenida de su laboratorio farmacéutico, provocando una muerte rápida y silenciosa para impedir que Valeria arruinara su carrera al día siguiente.`
    }
  },

  // --------------------------------------------------------------------------
  // CASO 03: REENCUENTRO EN LA SIERRA (SIERRA DE MADRID) - MODO GRUPO (+2 JUGADORES)
  // --------------------------------------------------------------------------
  {
    id: 'sierra',
    mode: 'group',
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
    pinHint: 'El año en que ocurrió el accidente en la carretera del puerto según el recorte de periódico del salón: 2011.',
    prologue: `Sábado, 12 de diciembre. Una ventisca histórica corta las carreteras de la Sierra de Guadarrama, dejando incomunicado el refugio de montaña de Andrés Salgado (38 años), un exitoso juez de instrucción que ha invitado a cinco antiguos compañeros de facultad para conmemorar el 15º aniversario de su graduación. Durante la cena, Andrés anuncia que ha reabierto en secreto un caso archivado en 2011: el atropello mortal de un ciclista en esa misma carretera en el que todos estuvieron implicados tras una fiesta universitaria, y que mañana por la mañana entregará al culpable. A las 00:10 se va la luz en el refugio durante 4 minutos. Cuando vuelve el generador a las 00:14, Andrés yace muerto junto al ventanal con un golpe mortal en la nuca causado por un atizador de hierro.`,
    characters: [
      {
        id: 'c3_1',
        name: 'Laura Benítez',
        role: 'Fiscal Anticorrupción',
        age: 38,
        wardrobe: 'Jersey de cuello alto grueso, pantalones oscuros, aspecto firme.',
        publicBio: 'Compañera de promoción de Andrés y candidata a Fiscal Jefe.',
        alibi: 'Cuando se fue la luz a las 00:10 estaba en la cocina sirviendo infusiones junto a David. No me moví de allí hasta que encendimos las linternas de los móviles.',
        secret: 'En 2011 ibas en el asiento del copiloto del coche que atropelló al ciclista y convenciste a los demás de huir para no manchar tu expediente de oposiciones. Sin embargo, tú NO conducías el coche.',
        knowsAboutOthers: [
          'Durante el apagón de 4 minutos, escuchaste pasos pesados bajando por la escalera de madera desde el altillo hacia el salón.',
          'Sabes que Paula (la arquitecta) lleva toda la noche tomando ansiolíticos porque estaba aterrada por la amenaza de Andrés.'
        ],
        objectives: {
          act1: 'Intenta dirigir la investigación con frialdad jurídica sin admitir que ibas en aquel coche de 2011.',
          act2: 'Confirma que David estuvo contigo en la cocina durante el apagón.',
          act3: 'Averigua quién conducía realmente el coche en 2011: esa persona tenía el mayor motivo para matar a Andrés.'
        }
      },
      {
        id: 'c3_2',
        name: 'David Morales',
        role: 'Periodista de Investigación',
        age: 39,
        wardrobe: 'Chaqueta de pana o franela, barba cuidada, libreta pequeña.',
        publicBio: 'Reportero en un diario nacional. Siempre busca exclusivas.',
        alibi: 'Estuve en la cocina con Laura desde las 00:05 hasta las 00:15. Cuando se fue la luz a las 00:10, encendí la linterna de mi móvil a los 10 segundos y Laura estaba justo frente a mí.',
        secret: 'En 2011 tú NO estabas en el coche del atropello (te fuiste antes de la fiesta), pero dos años después descubriste lo que hicieron tus amigos y chantajeaste al dueño del coche (Sergio) para que te financiara tu primer medio digital a cambio de tu silencio.',
        knowsAboutOthers: [
          'Sabes que el coche del atropello de 2011 estaba a nombre de Sergio (el empresario), pero Sergio estaba demasiado borracho aquella noche para conducir.',
          'Viste a Óscar (el cirujano) manipular el cuadro eléctrico del pasillo a las 23:55.'
        ],
        objectives: {
          act1: 'Haz preguntas incisivas a todos sobre dónde estaban en 2011.',
          act2: 'Oculta el chantaje que le hiciste a Sergio.',
          act3: 'Usa lo que viste en el cuadro eléctrico a las 23:55.'
        }
      },
      {
        id: 'c3_3',
        name: 'Dr. Óscar Rivas',
        role: 'Cirujano Traumatólogo',
        age: 38,
        wardrobe: 'Jersey de cachemir oscuro, reloj metálico, actitud calculadora.',
        publicBio: 'Jefe de servicio en un hospital privado de Madrid.',
        alibi: 'A las 00:08 subí al baño del piso superior. Cuando se fue la luz a las 00:10 me quedé parado en el descansillo esperando a que saltara el generador automático.',
        secret: 'Eres el culpable. En 2011 eras tú quien conducía el coche de Sergio porque él estaba dormido atrás, y atropellaste al ciclista. Si Andrés reabría el caso mañana, perderías tu licencia médica y entrarías en prisión. A las 23:55 programaste un cortocircuito retardado en el cuadro eléctrico con un clip metálico y un temporizador de cocina, bajaste a oscuras a las 00:11 usando unas gafas de visión nocturna de caza que había en el armario del altillo, golpeaste a Andrés con el atizador y volviste a subir antes de las 00:14.',
        knowsAboutOthers: [
          'Sabes que Laura iba de copiloto aquella noche y fue quien dijo "acelera y vámonos".',
          'Como médico, puedes confirmar que Andrés murió de un único golpe seco en el cráneo.'
        ],
        objectives: {
          act1: 'Asegura que el apagón fue culpa de la tormenta de nieve.',
          act2: 'Intenta que todos crean que el dueño del coche (Sergio) era quien conducía en 2011.',
          act3: 'Niega haber bajado las escaleras durante los 4 minutos de oscuridad.'
        }
      },
      {
        id: 'c3_4',
        name: 'Paula Velasco',
        role: 'Arquitecta y Diseñadora',
        age: 37,
        wardrobe: 'Bufanda gruesa de lana, ropa cómoda de montaña elegante.',
        publicBio: 'Diseñó la reforma de este mismo refugio de montaña para Andrés hace tres años.',
        alibi: 'Estaba sentada en el sofá del rincón leyendo junto a la lámpara de pie. Cuando se fue la luz a las 00:10 me quedé quieta allí mismo paralizada por el miedo.',
        secret: 'En 2011 ibas en el asiento trasero del coche. Durante años te comió la culpa y enviaste dinero anónimamente a la viuda del ciclista. El mes pasado le confesaste por carta a Andrés que tú ibas en ese coche, provocando que él organizara esta cena.',
        knowsAboutOthers: [
          'Como arquitecta del refugio, sabes que el generador eléctrico NUNCA tarda 4 minutos en arrancar (tarda 5 segundos), salvo que alguien manipule el cuadro principal.',
          'Durante el apagón sentiste una corriente de aire frío y el roce de alguien pasando muy rápido desde la escalera hacia el ventanal donde estaba Andrés.'
        ],
        objectives: {
          act1: 'Explica la anomalía técnica del generador eléctrico.',
          act2: 'Confiesa tu culpa moral por el accidente de 2011 cuando sea necesario.',
          act3: 'Ayuda a reconstruir quién condujo realmente aquel coche.'
        }
      },
      {
        id: 'c3_5',
        name: 'Sergio Castaño',
        role: 'Empresario Tecnológico',
        age: 39,
        wardrobe: 'Chaleco acolchado sobre camisa, aspecto deportivo.',
        publicBio: 'Fundador de una startup de ciberseguridad. Mejor amigo de Andrés en la carrera.',
        alibi: 'A las 00:05 salí al porche acristalado a intentar coger cobertura con el móvil. Estaba allí cuando se apagaron las luces a las 00:10 y me visteis a través del cristal cuando volvió la luz.',
        secret: 'El coche del atropello de 2011 era tuyo, pero tú ibas completamente dormido en el asiento de atrás tras beber demasiado. Quien conducía tu coche aquella noche era Óscar Rivas. Además, llevas años pagando el silencio de David.',
        knowsAboutOthers: [
          'Tú estabas en el porche acristalado iluminado por la nieve de fuera: Paula y Laura pudieron verte perfectamente a través del cristal durante el apagón.',
          'Guardas en tu móvil un mensaje antiguo de 2011 donde Óscar te pedía perdón por "haber cogido las llaves de tu coche y haber arruinado la noche".'
        ],
        objectives: {
          act1: 'Demuestra tu coartada en el porche acristalado.',
          act2: 'Aclara que aunque el coche era tuyo, tú no conducías en 2011.',
          act3: 'Aporta la prueba de quién conducía realmente tu vehículo aquella noche.'
        }
      },
      {
        id: 'c3_6',
        name: 'Martín Salgado',
        role: 'Hermano menor de Andrés',
        age: 33,
        wardrobe: 'Sudadera térmica, botas de montaña, aspecto algo rebelde.',
        publicBio: 'Guarda forestal en la Sierra. No estudió con ellos, estaba allí para cuidar el refugio.',
        alibi: 'A las 00:05 fui al cuarto de calderas exterior para echar más leña y revisar el depósito de gasóleo. Volví a entrar a las 00:15 justo cuando ya gritabais.',
        secret: 'Tenías una deuda de 25.000 € con unos prestamistas y esta tarde le pediste dinero a tu hermano Andrés. Discutisteis porque él se negó a dártelo hasta que dejaras las apuestas.',
        knowsAboutOthers: [
          'Tú guardabas unos prismáticos de visión nocturna de tu trabajo forestal en el armario del altillo superior; al revisar el armario después del crimen, viste que estaban cambiados de sitio y tenían un pequeño arañazo reciente.',
          'El cuadro eléctrico no sufrió ninguna subida de tensión por la nieve: alguien puenteó el fusible principal.'
        ],
        objectives: {
          act1: 'Oculta la discusión por dinero con tu hermano.',
          act2: 'Aporta tus conocimientos técnicos sobre el refugio y el equipo forestal del altillo.',
          act3: 'Conecta los prismáticos de visión nocturna con la persona que estaba en el piso de arriba.'
        }
      }
    ],
    crimeSceneRooms: [
      {
        id: 'ventanal',
        name: 'Salón y Ventanal Norte',
        clueTitle: 'Cuerpo de Andrés y Atizador',
        detail: 'Andrés yace junto al ventanal. El atizador de hierro de la chimenea está en el suelo con restos de sangre. El golpe fue asestado con precisión quirúrgica en la base del cráneo a pesar de la oscuridad total.'
      },
      {
        id: 'cuadro',
        name: 'Pasillo y Cuadro Eléctrico',
        clueTitle: 'Fusible puenteado',
        detail: 'Dentro de la caja de automáticos hay un clip metálico doblado que provocó el corte de 4 minutos exactamente a las 00:10.'
      },
      {
        id: 'altillo',
        name: 'Altillo y Baño Superior',
        clueTitle: 'Armario de equipo forestal',
        detail: 'Sobre una estantería hay unos prismáticos de visión nocturna de Martín. En la goma del ocular derecho hay un rastro mínimo de gel hidroalcohólico hospitalario.'
      },
      {
        id: 'mesa_centro',
        name: 'Mesa de Estudio del Refugio',
        clueTitle: 'Recorte de prensa de 2011',
        detail: 'Un recorte amarillento titulado: "Navacerrada, 14 de mayo de 2011: Muere un ciclista tras ser arrollado por un vehículo que se dio a la fuga".'
      }
    ],
    act1Clues: [
      {
        id: 'p3_1_1',
        type: 'Informe Forense',
        title: 'Precisión del golpe en oscuridad absoluta',
        content: 'El asesino asestó un único impacto mortal en el hueso occipital de Andrés durante los 4 minutos de apagón total (00:10 - 00:14) sin tropezar con ningún mueble del salón.'
      },
      {
        id: 'p3_1_2',
        type: 'Evidencia Física',
        title: 'Cuadro eléctrico saboteado',
        content: 'El apagón no fue causado por la tormenta: el diferencial general fue desconectado manualmente mediante un puente metálico instalado minutos antes.'
      },
      {
        id: 'p3_1_3',
        type: 'Ubicación durante el apagón',
        title: 'Mapa de posiciones a las 00:10',
        content: 'Laura y David (Cocina, juntos) · Sergio (Porche acristalado, visible desde dentro) · Paula (Sofá rincón) · Martín (Cuarto calderas exterior) · Óscar (Piso superior / Altillo).'
      },
      {
        id: 'p3_1_4',
        type: 'Recorte de Prensa',
        title: 'Fecha del accidente sin resolver',
        content: 'El accidente ocurrió en el año 2011. Andrés usaba ese año como PIN de su teléfono.'
      }
    ],
    victimPhone: {
      owner: 'Andrés Salgado (Juez)',
      wallpaperText: 'Verdad y Justicia · 2011',
      chats: [
        {
          sender: 'Paula (Arquitecta)',
          time: 'Ayer 18:20',
          messages: [
            { from: 'other', text: 'Andrés, no puedo vivir más con esto. En 2011 íbamos cuatro en el coche de Sergio. Yo iba detrás, Laura de copiloto y Óscar conducía.', time: '18:18' },
            { from: 'victim', text: 'Gracias por ser valiente, Paula. Mañana en el refugio le daré a Óscar la oportunidad de entregarse antes de emitir la orden de detención.', time: '18:20' }
          ]
        },
        {
          sender: 'Sergio (Empresario)',
          time: 'Hoy 14:10',
          messages: [
            { from: 'other', text: 'Andrés, te reenvío el SMS que guardé de mayo de 2011 donde Óscar reconoce que cogió mi coche esa noche.', time: '14:10' }
          ]
        }
      ],
      photos: [
        {
          title: 'Captura SMS Mayo 2011',
          caption: 'Mensaje enviado por Óscar Rivas el 15/05/2011: "Sergio, te juro que no lo vi en la curva, cogí tus llaves porque tú ibas dormido. No digas nada a nadie o nos arruinamos la vida".'
        }
      ],
      notes: [
        {
          title: 'Auto de Reapertura - Caso 2011',
          content: 'Imputado principal por homicidio imprudente y omisión del deber de socorro: Óscar Rivas (conductor del vehículo).'
        }
      ],
      voicemail: {
        from: 'Secretario Judicial - Juzgado nº 4',
        duration: '0:21',
        transcript: '"Señoría, ya tengo listo el auto de imputación contra el Dr. Óscar Rivas por el atropello de 2011. En cuanto baje usted mañana de la sierra lo firmamos."'
      }
    },
    act2Clues: [
      {
        id: 'p3_2_1',
        type: 'Prueba Científica',
        title: 'Rastro en los prismáticos de visión nocturna',
        content: 'En el visor nocturno guardado en el altillo superior se halló clorhexidina y gel antiséptico quirúrgico, usado exclusivamente por personal médico como el Dr. Óscar Rivas.'
      },
      {
        id: 'p3_2_2',
        type: 'Cronología',
        title: 'El puente eléctrico',
        content: 'El clip utilizado para provocar el cortocircuito retardado a las 00:10 es acero inoxidable de grado quirúrgico.'
      }
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: La pieza que faltaba del apagón',
      description: 'Al revisar el bolsillo interior de la chaqueta de Óscar Rivas se encuentra un pequeño temporizador digital silencioso sincronizado exactamente a las 00:10.'
    },
    timelineEvents: [
      { id: 'm1', time: '2011', label: 'Óscar Rivas conduce el coche de Sergio borracho, atropella a un ciclista y huye.' },
      { id: 'm2', time: '23:55', label: 'Óscar sabotea el cuadro eléctrico para provocar un apagón de 4 minutos a las 00:10.' },
      { id: 'm3', time: '00:08', label: 'Óscar sube al altillo superior y toma los prismáticos de visión nocturna de Martín.' },
      { id: 'm4', time: '00:11', label: 'En oscuridad total, Óscar baja guiado por la visión nocturna y golpea a Andrés con el atizador.' },
      { id: 'm5', time: '00:14', label: 'Óscar deja los prismáticos en el altillo justo antes de que vuelva la luz.' }
    ],
    solution: {
      culpritId: 'c3_3',
      culpritName: 'Dr. Óscar Rivas (El Cirujano)',
      weapon: 'Atizador de hierro de la chimenea (ejecutado usando prismáticos de visión nocturna durante un apagón provocado)',
      motive: 'Evitar ser detenido y perder su licencia médica al descubrir que Andrés tenía pruebas de que él conducía el coche en el atropello mortal de 2011.',
      fullExplanation: `Todos tenían coartadas verificables durante el apagón salvo Óscar Rivas, que estaba en el piso superior. Sabiendo que Andrés iba a imputarlo a la mañana siguiente gracias al testimonio de Paula y al SMS conservado por Sergio, Óscar saboteó el cuadro eléctrico a las 23:55 para provocar un corte de luz de 4 minutos a las 00:10. Subió al altillo, se equipó con los prismáticos de visión nocturna de Martín, bajó en silencio aprovechando la oscuridad absoluta (donde los demás estaban ciegos), asestó un golpe certero con el atizador en la nuca de Andrés y regresó arriba antes de las 00:14.`
    }
  },

  // --------------------------------------------------------------------------
  // CASO 04: EL RETIRO DEL SILENCIO (EMPORDÀ) - MODO GRUPO (+2 JUGADORES)
  // --------------------------------------------------------------------------
  {
    id: 'retiro',
    mode: 'group',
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
    pinHint: 'La hora exacta del toque de campana del alba que rige la disciplina del monasterio y aparece en el reglamento del claustro: 04:30 (0430).',
    prologue: `Domingo, 8 de noviembre. En una antigua masía-monasterio del Empordà se celebra un exclusivo retiro de silencio de 72 horas dirigido por Julián Ferrer (52 años), gurú espiritual y autor de best-sellers de autoayuda. La regla es absoluta: está prohibido pronunciar una sola palabra; los asistentes solo pueden comunicarse mediante pequeñas libretas de notas y dejar sus teléfonos móviles custodiados en recepción. A las 21:00, tras la meditación nocturna en el claustro iluminado solo por velas, todos se retiran a sus celdas. A las 21:35, el ayudante encuentra a Julián muerto en su celda de meditación, asfixiado tras inhalar un incienso adulterado con monóxido/gases tóxicos mientras dormía con la puerta cerrada por dentro... aparentemente.`,
    characters: [
      {
        id: 'c4_1',
        name: 'Marta Rovira',
        role: 'Editora Literaria',
        age: 46,
        wardrobe: 'Ropa holgada de lino beige o blanco, aspecto zen.',
        publicBio: 'Ha publicado los cuatro libros millonarios de Julián Ferrer.',
        alibi: 'A las 21:05 fui a mi celda (nº 2) y me quedé leyendo con una vela hasta las 21:35. No salí al claustro.',
        secret: 'Julián te había comunicado por nota esta tarde que rompía su contrato con tu editorial para autopublicarse, lo que suponía la quiebra de tu sello editorial. Le dejaste una nota suplicándole que lo reconsiderara, pero no lo mataste.',
        knowsAboutOthers: [
          'En tu libreta guardas la respuesta escrita de Julián a las 20:30: "No es por dinero, Marta; mañana voy a confesar ante todos que mi filosofía es una farsa".',
          'Viste a Héctor (el ex-socio) salir de la sala de calderas/inciensos a las 21:10 con las manos manchadas de hollín.'
        ],
        objectives: {
          act1: 'Respeta el espíritu sereno del retiro mientras ocultas tu desesperación editorial.',
          act2: 'Muestra la nota donde Julián anunciaba que confesaría que todo era una farsa.',
          act3: 'Señala quién tenía más que perder si el imperio espiritual de Julián caía.'
        }
      },
      {
        id: 'c4_2',
        name: 'Héctor Solís',
        role: 'Co-fundador y Gestor del Centro',
        age: 49,
        wardrobe: 'Túnica o camisa de algodón orgánico oscura, mala de cuentas en la muñeca.',
        publicBio: 'Socio de Julián. Gestiona los retiros de lujo (3.000 € por persona) y las donaciones.',
        alibi: 'De 21:05 a 21:20 estuve en la sala de calderas revisando el tiro de las estufas de leña y preparando los pebeteros de incienso para la mañana siguiente. A las 21:20 entré en mi celda.',
        secret: 'Eres el culpable. Llevas cinco años desviando las donaciones benéficas de la fundación de Julián a una cuenta en Andorra (más de 800.000 €). Julián descubrió el desfalco ayer y te escribió una nota diciendo que mañana lunes rompería el silencio para denunciarte ante los alumnos y la policía. A las 21:12 colocaste un cono de incienso modificado con carbón activado y cianuro de hidrógeno sólido en el pebetero de la celda de Julián antes de que él entrara, y cerraste el pestillo exterior simulando un cierre interior mediante un hilo fino que retiraste por debajo de la puerta.',
        knowsAboutOthers: [
          'Sabes que Inés (la alumna VIP) había pagado 50.000 € por una terapia privada que Julián canceló.',
          'Viste a Tomás (el periodista infiltrado) escondiendo una grabadora bajo su cojín en el claustro.'
        ],
        objectives: {
          act1: 'Mantén la calma absoluta y culpa a un accidente con las estufas de leña.',
          act2: 'Señala a Tomás como un infiltrado sospechoso.',
          act3: 'Intenta convencer a todos de que la puerta estaba cerrada por dentro y que fue un suicidio.'
        }
      },
      {
        id: 'c4_3',
        name: 'Inés Alcázar',
        role: 'Empresaria y Alumna del Retiro',
        age: 42,
        wardrobe: 'Chales de lana suave, ropa cómoda elegante.',
        publicBio: 'Heredera de una cadena hotelera. Acudió al retiro buscando superar un divorcio.',
        alibi: 'A las 21:05 entré en mi celda (nº 4). A las 21:15 salí un momento al baño común del claustro y volví a acostarme.',
        secret: 'Tuviste una relación sentimental con Julián el año pasado y él te pidió 50.000 € para "ampliar el monasterio", pero luego te bloqueó. Viniste al retiro para exigirle tu dinero en persona.',
        knowsAboutOthers: [
          'Cuando saliste al baño a las 21:15, viste a Héctor agachado frente a la puerta de la celda de Julián tirando de un hilo fino antes de marcharse rápido.',
          'Sabes que en la recepción están guardados todos los móviles en una caja sin llave.'
        ],
        objectives: {
          act1: 'Oculta que tuviste un romance con el gurú.',
          act2: 'Revela lo que viste a las 21:15 frente a la puerta de la celda de Julián.',
          act3: 'Demuestra que la puerta no estaba cerrada desde dentro.'
        }
      },
      {
        id: 'c4_4',
        name: 'Tomás Bermejo',
        role: 'Periodista infiltrado (bajo nombre falso)',
        age: 34,
        wardrobe: 'Ropa sencilla de senderismo/retiro, libreta siempre lista.',
        publicBio: 'Se inscribió como "Carlos, diseñador gráfico", pero es periodista de investigación.',
        alibi: 'A las 21:05 fui al claustro a anotar mis observaciones del día y a las 21:18 entré en mi celda (nº 5).',
        secret: 'Estás escribiendo un reportaje destapando las estafas financieras de la fundación de Julián y Héctor. No venías a matar a nadie, sino a conseguir pruebas.',
        knowsAboutOthers: [
          'Tienes fotografías tomadas con una microcámara de los extractos bancarios de la fundación en Andorra a nombre de Héctor Solís.',
          'Viste a Valeria/Nuria (la cocinera) echar unas hierbas extrañas en la infusión de Julián a las 20:45.'
        ],
        objectives: {
          act1: 'Intenta que no descubran que eres periodista hasta el Acto II.',
          act2: 'Saca a la luz los extractos bancarios de Andorra.',
          act3: 'Ayuda a unir todas las notas escritas durante el silencio.'
        }
      },
      {
        id: 'c4_5',
        name: 'Nuria Puig',
        role: 'Cocinera y Herbolaria del Monasterio',
        age: 37,
        wardrobe: 'Delantal de lino natural, pañuelo en el pelo.',
        publicBio: 'Encargada de la dieta ayurvédica y las infusiones del retiro.',
        alibi: 'De 21:00 a 21:35 estuve en la cocina limpiando y dejando en remojo los cereales del desayuno. A las 21:35 fui a llevar una jarra de agua a la celda de Julián y lo encontré muerto.',
        secret: 'Echaste una dosis alta de valeriana y amapola silvestre en la infusión nocturna de Julián a las 20:45 para que durmiera profundamente y no descubriera que tu novio (un proveedor local) cobraba facturas duplicadas por las verduras ecológicas.',
        knowsAboutOthers: [
          'Gracias a tu infusión sedante, Julián quedó profundamente dormido nada más entrar en su celda a las 21:10, lo que explica por qué no se despertó al inhalar el humo tóxico.',
          'Sabes que Julián usaba siempre el horario del toque de campana del alba (04:30) como clave en su móvil.'
        ],
        objectives: {
          act1: 'Oculta que sedaste ligeramente su infusión nocturna.',
          act2: 'Cuando la autopsia revele sedantes suaves, confiesa lo de la valeriana para descartar que fuera la causa de la muerte.',
          act3: 'Explica por qué Julián no reaccionó al olor del incienso envenenado.'
        }
      },
      {
        id: 'c4_6',
        name: 'Gabriel Montes',
        role: 'Músico y Terapeuta de Cuencos Tibetanos',
        age: 40,
        wardrobe: 'Camisa amplia oscura, colgante étnico.',
        publicBio: 'Encargado de las sesiones sonoras del retiro.',
        alibi: 'A las 21:05 fui a la sala de meditación a recoger mis cuencos tibetanos y luego me fui a mi celda (nº 6) a las 21:20.',
        secret: 'Julián te había plagiado una composición musical entera para sus meditaciones guiadas en Spotify sin pagarte derechos de autor. Le exigiste 30.000 € por escrito antes de la cena.',
        knowsAboutOthers: [
          'Al pasar por el pasillo de celdas a las 21:14 oliste un olor químico acre (como almendras amargas/carbón) saliendo únicamente de la rendija de la celda de Julián.',
          'Viste a Héctor tirar un carrete de hilo de pescar en la papelera del claustro.'
        ],
        objectives: {
          act1: 'Habla de las notas escritas que se intercambiaron antes de dormir.',
          act2: 'Aporta el dato del olor químico acre en la rendija de la puerta a las 21:14.',
          act3: 'Conecta el hilo de pescar de la papelera con el truco del pestillo.'
        }
      }
    ],
    crimeSceneRooms: [
      {
        id: 'celda_julian',
        name: 'Celda del Maestro (nº 1)',
        clueTitle: 'Pebetero y Pestillo Interior',
        detail: 'Julián yace en el futón. El pebetero de bronce contiene cenizas grises con olor químico. El pestillo interior estaba echado, pero tiene marcas recientes de rozadura metálica en su argolla.'
      },
      {
        id: 'claustro',
        name: 'Claustro y Papelera',
        clueTitle: 'Notas de Silencio y Carrete de Hilo',
        detail: 'En la papelera del claustro hay un trozo de hilo de nailon transparente y una nota quemada parcialmente donde se lee: "...Mañana lunes romperé el silencio y entregaré las cuentas de Andorra a la policía — J."'
      },
      {
        id: 'calderas',
        name: 'Sala de Calderas e Inciensos',
        clueTitle: 'Caja de conos modificados',
        detail: 'Junto a los suministros de Héctor hay una caja de conos de incienso artesanal y un frasco de ácido prúsico / cianuro sólido utilizado antiguamente para fumigar plagas de madera en la masía.'
      },
      {
        id: 'recepcion',
        name: 'Recepción del Monasterio',
        clueTitle: 'Reglamento del Retiro',
        detail: 'En el cartel de normas enmarcado pone: "Silencio absoluto hasta el toque de campana del alba a las 04:30".'
      }
    ],
    act1Clues: [
      {
        id: 'p4_1_1',
        type: 'Informe Forense',
        title: 'Asfixia por inhalación tóxica',
        content: 'Julián murió entre las 21:15 y las 21:25 por inhalación directa de gas cianhídrico desprendido al arder el cono de incienso de su celda. No hubo entrada forzada.'
      },
      {
        id: 'p4_1_2',
        type: 'Evidencia de la Puerta',
        title: 'El misterio de la habitación cerrada',
        content: 'La puerta de la celda nº 1 estaba cerrada con el pestillo interior. Sin embargo, la argolla del pestillo presenta un surco de fricción incompatible con cerrarlo con la mano.'
      },
      {
        id: 'p4_1_3',
        type: 'Nota de Silencio',
        title: 'Fragmento recuperado en el claustro',
        content: 'Nota con la caligrafía de Julián: "Se acabó encubrir el robo de las donaciones. Mañana a las 9:00 se acaba el silencio para ti."'
      },
      {
        id: 'p4_1_4',
        type: 'Normativa',
        title: 'Horario sagrado del retiro',
        content: 'El toque de campana del alba es a las 04:30. Julián usaba esa cifra en todas sus cerraduras y teléfonos.'
      }
    ],
    victimPhone: {
      owner: 'Julián Ferrer',
      wallpaperText: 'Silencio Interior · 04:30',
      chats: [
        {
          sender: 'Héctor (Socio)',
          time: 'Ayer 22:00 (Antes de entregar móviles)',
          messages: [
            { from: 'victim', text: 'Héctor, tengo los extractos de la cuenta en Andorra. Has robado 800.000 € de la fundación.', time: '21:55' },
            { from: 'other', text: 'Julián, no hagas nada durante el retiro. El lunes hablamos y lo solucionamos.', time: '22:00' }
          ]
        },
        {
          sender: 'Marta (Editora)',
          time: 'Ayer 19:30',
          messages: [
            { from: 'victim', text: 'Marta, lo siento pero no puedo seguir escribiendo libros sobre una paz interior que no existe. Voy a confesar todo.', time: '19:30' }
          ]
        }
      ],
      photos: [
        {
          title: 'Extracto Bancario Crèdit Andorrà',
          caption: 'Documento mostrando transferencias periódicas desde la Fundación Luz Interior hacia una cuenta titularidad de Héctor Solís.'
        }
      ],
      notes: [
        {
          title: 'Discurso para el lunes al romper el silencio',
          content: 'Queridos alumnos: debo pediros perdón y denunciar públicamente que mi socio Héctor Solís ha desviado vuestras donaciones a Andorra.'
        }
      ],
      voicemail: {
        from: 'Auditoría Fiscal Barcelona',
        duration: '0:18',
        transcript: '"Señor Ferrer, confirmamos que el único con firma autorizada en las cuentas vaciadas de la fundación es Héctor Solís. Tiene usted pruebas suficientes para una querella criminal."'
      }
    },
    act2Clues: [
      {
        id: 'p4_2_1',
        type: 'Prueba Material',
        title: 'Hilo de nailon y pestillo',
        content: 'El análisis de la argolla del pestillo de la celda nº 1 confirma que fue cerrado desde el exterior pasando un hilo de nailon por la argolla y retirándolo por debajo de la puerta tras encender el incienso envenenado.'
      },
      {
        id: 'p4_2_2',
        type: 'Química Forense',
        title: 'Composición del incienso',
        content: 'El cono de incienso contenía cristales de fumigación almacenados en la sala de calderas a la que solo Héctor Solís tenía llave.'
      }
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: El móvil guardado en recepción',
      description: 'Al revisar las cámaras del pasillo de recepción, se observa que a las 21:16 Héctor Solís intentó acceder a la caja de los teléfonos móviles para borrar los mensajes comprometedores de Julián, pero no conocía el PIN de 4 dígitos.'
    },
    timelineEvents: [
      { id: 'r1', time: '20:45', label: 'Nuria sirve a Julián una infusión con valeriana para que duerma profundo.' },
      { id: 'r2', time: '21:08', label: 'Héctor entra en la celda nº 1 y enciende un cono de incienso adulterado con veneno.' },
      { id: 'r3', time: '21:10', label: 'Julián entra en su celda, se tumba sedado por la valeriana y se duerme al instante.' },
      { id: 'r4', time: '21:15', label: 'Héctor cierra el pestillo desde fuera usando un hilo de nailon y lo retira por debajo de la puerta.' },
      { id: 'r5', time: '21:20', label: 'Julián fallece asfixiado por el humo tóxico en la habitación aparentemente cerrada por dentro.' }
    ],
    solution: {
      culpritId: 'c4_2',
      culpritName: 'Héctor Solís (Co-fundador y Gestor)',
      weapon: 'Cono de incienso adulterado con cristales fumigantes tóxicos + truco del pestillo con hilo de nailon',
      motive: 'Evitar que Julián rompiera el silencio el lunes para denunciarlo por el desfalco de 800.000 € de la fundación hacia cuentas en Andorra.',
      fullExplanation: `Héctor Solís estaba a punto de ir a prisión por robar 800.000 € de las donaciones benéficas de la fundación. Aprovechando la regla absoluta de silencio del retiro y que era el único encargado de preparar los pebeteros de incienso, colocó un cono adulterado con fumigante tóxico en la celda de Julián antes de las 21:10. Como Nuria había puesto valeriana en la infusión de Julián, este se durmió profundamente nada más tumbarse y no notó el humo. A las 21:15 (visto por Inés), Héctor cerró el pestillo interior desde fuera usando un hilo de nailon para simular un suicidio en habitación cerrada.`
    }
  },

  // --------------------------------------------------------------------------
  // CASO 05: EL APAGÓN DE LA ESTACIÓN ESPACIAL HELIOS-4 (MODO COOPERATIVO PAREJA)
  // --------------------------------------------------------------------------
  {
    id: 'helios',
    mode: 'couple',
    number: 'CASO 05',
    title: 'El apagón de la estación espacial Helios-4',
    subtitle: 'Tormenta solar en órbita, oxígeno cortado y dos detectives en gravedad cero',
    location: 'Órbita Baja Terrestre · Estación Helios-4',
    duration: '2 horas',
    actsLabel: '3 actos · 2 h',
    difficulty: 'Media-Alta',
    themeColor: '#38bdf8',
    audioTheme: 'space',
    pin: '2109',
    pinHint: 'La fecha de lanzamiento oficial de la estación orbital Helios-4 grabada en la placa conmemorativa de la esclusa: 21 de septiembre (2109).',
    prologue: `Viernes, 04:19 UTC. Una tormenta geomagnética de clase X5 impacta contra la magnetosfera terrestre y corta durante 90 minutos todas las comunicaciones por satélite entre la estación orbital Helios-4 y el control de misión en Tierra. Apenas seis minutos después, a las 04:25 UTC, salta la alarma de despresurización localizada en el Invernadero Hidropónico: la Dra. Elena Vance (38 años), jefa de botánica espacial, yace sin vida junto a las cámaras de cultivo aeropónico con el suministro local de oxígeno reducido al 8,2% y un cilindro de catalizador biológico fracturado a sus pies. En el módulo están los dos investigadores de guardia (Jugador/a 1 y Jugador/a 2), quienes deben cooperar para analizar todas las pruebas entre los cuatro tripulantes externos del turno nocturno y emitir al final su veredicto secreto para proclamar un ganador.`,
    characters: [
      {
        id: 'c5_1',
        name: 'Ing. Marcos Silva (Jugador/a 1)',
        role: 'Jugador 1 · Ingeniero Jefe de Soporte Vital',
        age: 36,
        wardrobe: 'Mono azul marino de misión con parches de ingeniería orbital.',
        publicBio: 'Responsable de válvulas atmosféricas, esclusas magnéticas y telemetría de presión de Helios-4. Forma equipo con la Dra. Sofía Mendoza.',
        alibi: 'De 04:05 a 04:25 UTC estuviste en la Bahía de Control Central estabilizando los reguladores de voltaje frente a la tormenta solar junto a Sofía.',
        secret: 'ROL DE JUGADOR/A 1 (INOCENTE): Cooperas al 100% con el Jugador/a 2 durante toda la investigación para descubrir quién de los cuatro tripulantes externos mató a Elena Vance. Tu análisis inicial confirma que la válvula maestra B-4 del invernadero NO falló por la tormenta solar: alguien la cerró manualmente y la bloqueó con un pasador metálico antes del apagón de radio.',
        knowsAboutOthers: [
          'Sabes que a las 04:14 UTC una tarjeta magnética de nivel logístico abrió la esclusa auxiliar del Invernadero Hidropónico.',
          'Al final del Acto III votarás en secreto por quién crees que es el verdadero culpable entre los sospechosos.'
        ],
        objectives: {
          act1: 'Comparte los registros de válvulas y esclusas con tu pareja para descartar un accidente técnico.',
          act2: 'Ayuda a deducir el PIN del dispositivo de Elena Vance y cruza los horarios de las tarjetas RFID.',
          act3: 'Ordena la cronología junto a tu pareja y prepara en secreto tu acusación individual para ganar.'
        }
      },
      {
        id: 'c5_2',
        name: 'Dra. Sofía Mendoza (Jugador/a 2)',
        role: 'Jugador 2 · Médica de Tripulación y Bioseguridad',
        age: 35,
        wardrobe: 'Bata técnica blanca sobre uniforme de vuelo, escáner biométrico.',
        publicBio: 'Supervisa las constantes vitales de los relojes biométricos de la tripulación y los análisis toxicológicos del módulo.',
        alibi: 'De 04:05 a 04:25 UTC monitorizabas las constantes biométricas desde el puesto médico central junto a Marcos.',
        secret: 'ROL DE JUGADOR/A 2 (INOCENTE): Trabajas codo con codo con el Jugador/a 1 para destapar el crimen. El reloj biométrico de Elena Vance registró una descarga súbita de adrenalina a las 04:15 UTC y parada respiratoria por hipoxia a las 04:18 UTC, un minuto antes de que empezara el corte de radio con Tierra.',
        knowsAboutOthers: [
          'Sabes que el reloj biométrico de Kenji Sato mostró sueño profundo ininterrumpido hasta las 04:25 UTC, mientras que el de Clara Lindqvist tuvo un pico de pulsaciones de 138 lpm a las 04:14 UTC.',
          'Al final del Acto III emitirás tu acusación secreta frente a tu pareja para decidir el ganador.'
        ],
        objectives: {
          act1: 'Aporta la hora exacta del fallecimiento (04:18 UTC) y los datos biométricos a tu pareja.',
          act2: 'Analiza el contenido del dispositivo de la víctima y los informes de laboratorio.',
          act3: 'Colabora en el tablero de Hilo Rojo y formula en secreto tu hipótesis ganadora.'
        }
      },
      {
        id: 'c5_3',
        name: 'Comandante Viktor Kovalenko',
        role: 'Sospechoso Externo · Comandante de Guardia',
        age: 48,
        wardrobe: 'Uniforme de comandante con insignias doradas de vuelo.',
        publicBio: 'Veterano cosmonauta al mando del reacoplamiento de la cápsula de retorno.',
        alibi: 'De 04:00 a 04:25 UTC permanecí en la cúpula de navegación reorientando manualmente los paneles solares para protegerlos de la eyección solar.',
        secret: 'Ocultó en el informe técnico una microfisura en el escudo térmico de la cápsula de retorno para no retrasar el regreso a Tierra; Elena lo descubrió y discutió con él a las 04:05 UTC, pero Viktor nunca salió de la cúpula de navegación.',
        knowsAboutOthers: [
          'Las cámaras internas del corredor central confirman que Viktor no abandonó la cúpula de navegación en toda la ventana crítica.',
          'Escuchó por el intercomunicador a Elena decir a las 04:11 UTC: "No voy a encubrir un robo de suministros en mi invernadero".'
        ],
        objectives: {
          act1: 'Declaración: Asegura que su prioridad absoluta era salvar los paneles solares de la estación.',
          act2: 'Declaración: Admite la discusión sobre el escudo térmico pero demuestra con cámaras que no se movió.',
          act3: 'Declaración: Coartada física 100% verificada.'
        }
      },
      {
        id: 'c5_4',
        name: 'Tariq Al-Mansoor',
        role: 'Sospechoso Externo · Analista de Telemetría',
        age: 32,
        wardrobe: 'Chaleco táctico con múltiples bolsillos y tablet de datos.',
        publicBio: 'Encargado de las antenas de banda Ka y el flujo de paquetes científicos hacia Houston.',
        alibi: 'Estuve frente a la consola de comunicaciones intentando mantener el enlace con Tierra. A las 04:13 fui dos minutos al módulo habitacional a por medicación para el vértigo.',
        secret: 'Descargó sin autorización los algoritmos de cultivo hidropónico de Elena en una memoria cifrada para venderlos a una empresa privada al aterrizar. Sin embargo, nunca se acercó al sector del invernadero.',
        knowsAboutOthers: [
          'Los sensores de proximidad del pasillo sur demuestran que Tariq fue hacia los dormitorios y nunca cruzó hacia el invernadero.',
          'A las 04:13 vio a Clara Lindqvist caminar muy rápido hacia la esclusa del invernadero con un rollo de cinta selladora industrial.'
        ],
        objectives: {
          act1: 'Declaración: Afirma que estaba saturado intentando estabilizar la antena de banda Ka.',
          act2: 'Declaración: Si descubren la descarga de datos, confiesa el espionaje industrial para demostrar que no es asesino.',
          act3: 'Declaración: Testigo clave del movimiento de Clara hacia el invernadero.'
        }
      },
      {
        id: 'c5_5',
        name: 'Clara Lindqvist',
        role: 'Sospechosa Externa · Responsable de Logística',
        age: 40,
        wardrobe: 'Mono gris de carga con guantes de trabajo enganchados al cinturón.',
        publicBio: 'Gestiona todo el inventario de contenedores, reactivos y suministros de la misión.',
        alibi: 'De 04:00 a 04:25 UTC estuve en el módulo de carga seca inventariando los contenedores de reserva antes de la tormenta solar.',
        secret: 'ES LA VERDADERA CULPABLE. Sustrajo 18 ampollas de catalizador biológico experimental (valoradas en 450.000 €) para venderlas en el mercado negro al aterrizar, rellenando los frascos con suero salino. Elena descubrió el fraude en sus análisis químicos e iba a transmitir la denuncia a Tierra en la ventana de las 04:30 UTC. A las 04:14 UTC Clara entró con su tarjeta en el invernadero, cerró manualmente la válvula de oxígeno B-4, la bloqueó con un pasador y dejó restos de su adhesivo de embalaje gris en la palanca.',
        knowsAboutOthers: [
          'Intentó falsificar el registro digital de inventario a las 04:02 UTC para ocultar las 18 unidades faltantes.',
          'El adhesivo industrial gris de sus guantes coincide exactamente con los restos hallados en la válvula de oxígeno B-4.'
        ],
        objectives: {
          act1: 'Declaración: Sostiene que el cierre de la válvula fue un fallo automático provocado por la tormenta solar.',
          act2: 'Declaración: Niega haber usado su tarjeta magnética en el invernadero a las 04:14 UTC.',
          act3: 'Declaración: Acusada principal al cruzarse el adhesivo gris, la tarjeta RFID y el informe de auditoría.'
        }
      },
      {
        id: 'c5_6',
        name: 'Dr. Kenji Sato',
        role: 'Sospechoso Externo · Físico de Materiales',
        age: 43,
        wardrobe: 'Sudadera térmica oscura y gafas de montura fina.',
        publicBio: 'Especialista en cristalización en microgravedad.',
        alibi: 'Estuve durmiendo en mi litera del módulo silencioso desde las 02:30 UTC con tapones auditivos hasta que sonó la alarma general a las 04:25.',
        secret: 'Usaba de madrugada sin permiso el horno térmico del invernadero de Elena para sintetizar aleaciones experimentales fuera de protocolo, pero esa noche permaneció encerrado en su litera.',
        knowsAboutOthers: [
          'El biomonitor de su litera y el sensor magnético de su puerta demuestran que no salió de su cabina entre las 02:30 y las 04:25 UTC.',
          'Sabía que Elena había pedido una auditoría urgente de los lotes de catalizador entregados por Logística.'
        ],
        objectives: {
          act1: 'Declaración: Muestra sorpresa total al despertarse con la alarma de despresurización.',
          act2: 'Declaración: Confirma que Elena sospechaba que los reactivos entregados por Logística estaban adulterados.',
          act3: 'Declaración: Inocente con coartada biométrica cerrada.'
        }
      }
    ],
    crimeSceneRooms: [
      {
        id: 'invernadero_h4',
        name: 'Invernadero Hidropónico',
        clueTitle: 'Válvula de oxígeno B-4 bloqueada',
        detail: 'La válvula maestra B-4 del suministro de oxígeno está cerrada manualmente a tope y trabada con un pasador mecánico. En la palanca hay restos de adhesivo industrial gris.'
      },
      {
        id: 'logistica_h4',
        name: 'Módulo de Carga y Logística',
        clueTitle: 'Cajas de catalizador violadas',
        detail: 'Tres contenedores de catalizador biológico tienen el precinto cortado y vuelto a sellar con cinta adhesiva gris idéntica a la hallada en la válvula B-4. Faltan 18 ampollas originales.'
      },
      {
        id: 'esclusa_h4',
        name: 'Esclusa Central y Placa',
        clueTitle: 'Placa de lanzamiento 2109 y lector RFID',
        detail: 'Junto al lector biométrico luce la placa metálica: "ESTACIÓN ORBITAL HELIOS-4 · LANZAMIENTO 21/09 (2109)". El registro electrónico marca el paso de la tarjeta de Clara Lindqvist hacia el invernadero a las 04:14 UTC.'
      },
      {
        id: 'telemetria_h4',
        name: 'Bahía de Telemetría',
        clueTitle: 'Cola de transmisión a Tierra',
        detail: 'En la bandeja de salida programada para las 04:30 UTC hay un informe firmado por Elena Vance titulado: "DENUNCIA FRAUDE LOGÍSTICO — SUSTRACCIÓN DE 18 LOTES DE CATALIZADOR".'
      }
    ],
    act1Clues: [
      {
        id: 'p5_1_1',
        type: 'Telemetría Biométrica',
        title: 'Hora exacta del fallecimiento (04:18 UTC)',
        content: 'El reloj biométrico de Elena Vance registra caída brusca de oxígeno en sangre a las 04:15 UTC y parada cardiorrespiratoria por hipoxia a las 04:18 UTC, un minuto antes del corte de comunicaciones.'
      },
      {
        id: 'p5_1_2',
        type: 'Ingeniería de Soporte Vital',
        title: 'Sabotaje mecánico de la válvula B-4',
        content: 'La tormenta geomagnética no afectó a las válvulas neumáticas: la llave B-4 fue girada manualmente y asegurada con un pasador para impedir que el sistema automático la reabriera.'
      },
      {
        id: 'p5_1_3',
        type: 'Registro de Accesos',
        title: 'Lectura de tarjetas magnéticas (04:00 - 04:25 UTC)',
        content: '04:05 Cúpula Navegación (Viktor) · 04:13 Pasillo Sur Habitacional (Tariq) · 04:14 Esclusa Auxiliar Invernadero (Clara Lindqvist) · 04:25 Alarma General.'
      },
      {
        id: 'p5_1_4',
        type: 'Objeto de Misión',
        title: 'Código conmemorativo de Helios-4',
        content: 'Todos los protocolos de lanzamiento de la estación están vinculados a la fecha inaugural 21 de septiembre (2109), cifra que Elena usaba como PIN de su tablet.'
      }
    ],
    victimPhone: {
      owner: 'Dra. Elena Vance (Tablet Biométrica)',
      wallpaperText: 'HELIOS-4 · Lanzamiento 2109',
      chats: [
        {
          sender: 'Clara Lindqvist (Logística)',
          time: '03:52 UTC',
          messages: [
            { from: 'victim', text: 'Clara, he analizado los últimos 18 frascos de catalizador que me entregaste. Son agua destilada con sal.', time: '03:48 UTC' },
            { from: 'other', text: 'Elena, por favor, no envíes ese informe a Houston. Cuando bajemos a Tierra te explico todo y lo devuelvo.', time: '03:50 UTC' },
            { from: 'victim', text: 'Has saboteado seis meses de investigación orbital. En la ventana de las 04:30 UTC lo envío al control de misión.', time: '03:52 UTC' }
          ]
        },
        {
          sender: 'Comandante Viktor Kovalenko',
          time: '04:06 UTC',
          messages: [
            { from: 'victim', text: 'Viktor, revisa esa microfisura del escudo térmico antes de autorizar el descenso.', time: '04:05 UTC' },
            { from: 'other', text: 'Estoy en la cúpula de navegación reorientando los paneles para la tormenta solar. Luego lo revisamos.', time: '04:06 UTC' }
          ]
        },
        {
          sender: 'Dr. Kenji Sato',
          time: '02:15 UTC',
          messages: [
            { from: 'other', text: 'Elena, me voy a dormir al módulo silencioso. Avísame mañana cuando tengas los resultados del lote de nutrientes.', time: '02:15 UTC' }
          ]
        }
      ],
      photos: [
        {
          title: 'Espectrometría Lote #44-B',
          caption: 'Gráfica química que demuestra que las 18 ampollas entregadas por Logística fueron vaciadas y rellenadas con solución salina.'
        }
      ],
      notes: [
        {
          title: 'Reporte Prioritario Houston 04:30 UTC',
          content: 'Responsable directa de la sustracción y adulteración de catalizadores biológicos: Clara Lindqvist (Oficial de Logística).'
        }
      ],
      voicemail: {
        from: 'Grabación de emergencia · Invernadero',
        duration: '0:16',
        transcript: '"Alguien ha echado el pasador exterior de la escotilla... ¡Clara, abre la válvula de oxígeno B-4, no puedo respirar!"'
      }
    },
    act2Clues: [
      {
        id: 'p5_2_1',
        type: 'Análisis Microscópico',
        title: 'Residuo en la palanca de la válvula B-4',
        content: 'Los restos adheridos al metal de la válvula B-4 corresponden a polímero adhesivo industrial gris empleado exclusivamente en el sellado de contenedores del módulo de Logística.'
      },
      {
        id: 'p5_2_2',
        type: 'Auditoría Informática',
        title: 'Manipulación de inventario a las 04:02 UTC',
        content: 'Desde la terminal personal de Clara Lindqvist se intentó borrar el registro de salida de 18 ampollas de catalizador doce minutos antes del crimen.'
      }
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: Hallazgo en el contenedor de residuos de Logística',
      description: 'Al inspeccionar el compartimento de sellado de Clara Lindqvist se encuentran los 18 viales originales de catalizador biológico ocultos dentro de un traje de carga y sus guantes impregnados con el mismo adhesivo gris de la válvula B-4.'
    },
    timelineEvents: [
      { id: 'h1', time: '03:52', label: 'Elena avisa por mensaje a Clara de que a las 04:30 denunciará el robo de los 18 catalizadores.' },
      { id: 'h2', time: '04:02', label: 'Clara intenta alterar el inventario digital de logística para encubrir la sustracción.' },
      { id: 'h3', time: '04:14', label: 'Clara usa su tarjeta magnética para entrar en el sector del Invernadero Hidropónico.' },
      { id: 'h4', time: '04:15', label: 'Clara cierra manualmente la válvula de oxígeno B-4 y deja restos de adhesivo gris en la palanca.' },
      { id: 'h5', time: '04:18', label: 'Elena fallece por hipoxia un minuto antes de que comience la tormenta solar de las 04:19.' }
    ],
    solution: {
      culpritId: 'c5_5',
      culpritName: 'Clara Lindqvist (Responsable de Logística)',
      weapon: 'Cierre manual y bloqueo con pasador de la válvula maestra de oxígeno B-4 del invernadero',
      motive: 'Impedir que Elena enviara a Tierra a las 04:30 UTC la auditoría que probaba el robo y adulteración de 18 lotes de catalizador biológico.',
      fullExplanation: `Clara Lindqvist había sustraído 18 ampollas de catalizador biológico de alto valor para venderlas en el mercado negro al aterrizar, rellenando los envases con suero salino. Cuando la Dra. Elena Vance detectó la adulteración y le comunicó a las 03:52 UTC que lo reportaría a Houston en la ventana de las 04:30, Clara aprovechó los minutos previos al apagón geomagnético de las 04:19: entró con su tarjeta en el sector del invernadero a las 04:14, cerró manualmente la válvula de oxígeno B-4, la trabó con un pasador y dejó restos de adhesivo gris de sus guantes en la palanca.`
    }
  },

  // --------------------------------------------------------------------------
  // CASO 06: LA ÚLTIMA FUNCIÓN DEL TEATRO OLYMPIA (1928) (MODO COOPERATIVO PAREJA)
  // --------------------------------------------------------------------------
  {
    id: 'olympia',
    mode: 'couple',
    number: 'CASO 06',
    title: 'La última función del Teatro Olympia (1928)',
    subtitle: 'Una copa amarga en el camerino, una caja de espejos trabada y un duelo en Madrid',
    location: 'Madrid · Gran Teatro Olympia (1928)',
    duration: '2 horas',
    actsLabel: '3 actos · 2 h',
    difficulty: 'Media',
    themeColor: '#d4af37',
    audioTheme: 'noir',
    pin: '1928',
    pinHint: 'El año de inauguración y estreno de la gran revista "Sombras de Oriente" impreso en el programa de mano y en la caja fuerte del camerino: 1928.',
    prologue: `Sábado por la noche, noviembre de 1928. El Gran Teatro Olympia de Madrid rebosa público de etiqueta para el estreno de la gran revista de ilusionismo "Sombras de Oriente". Justo antes de alzarse el telón para el tercer acto, a las 22:26, el ilusionista estrella Julián "El Gran Bellini" (44 años) cae fulminado en su camerino principal tras beber su copa habitual de agua tónica, mientras la caja de desaparición de espejos del escenario aparece bloqueada desde el exterior. Dos testigos privilegiados entre bastidores (Jugador/a 1 y Jugador/a 2) unen sus fuerzas para investigar a los cuatro sospechosos del teatro y descubrir en secreto quién planeó el asesinato.`,
    characters: [
      {
        id: 'c6_1',
        name: 'Carmen Valdés (Jugador/a 1)',
        role: 'Jugador 1 · Regidora General de Escena',
        age: 34,
        wardrobe: 'Traje sastre de época años 20 con cronómetro de mano y libreto de escena.',
        publicBio: 'Controla cada entrada, salida y cambio de telón detrás del escenario del Teatro Olympia. Hace equipo con Arturo Mendoza.',
        alibi: 'De 22:15 a 22:30 estuviste en el lateral izquierdo del escenario coordinando los cambios de decorado del tercer acto.',
        secret: 'ROL DE JUGADOR/A 1 (INOCENTE): Colaboras abiertamente con el Jugador/a 2 durante los tres actos para reconstruir la cronología entre bastidores. Confirmas que nadie del público pudo entrar a la zona de camerinos durante el entreacto.',
        knowsAboutOthers: [
          'Viste al tramoyista Tomás subir al puente de cuerdas a las 22:15, por lo que nunca bajó al pasillo de camerinos.',
          'Al final del Acto III votarás en secreto por quién crees que asesinó a Bellini para ganar el duelo deductivo.'
        ],
        objectives: {
          act1: 'Comparte con tu pareja el control de horarios de entrada y salida de bastidores.',
          act2: 'Cruza los testimonios de la modista y los recibos hallados en gerencia.',
          act3: 'Completa el Hilo Rojo con tu pareja y registra en secreto tu hipótesis final.'
        }
      },
      {
        id: 'c6_2',
        name: 'Arturo Mendoza (Jugador/a 2)',
        role: 'Jugador 2 · Crítico Teatral Invitado',
        age: 37,
        wardrobe: 'Abrigo de paño oscuro, sombrero borsalino y cuaderno de cronista.',
        publicBio: 'Prestigiado crítico invitado a cubrir el estreno desde bambalinas. Colabora con Carmen Valdés.',
        alibi: 'De 22:15 a 22:28 estuviste tomando notas junto al pasillo de prensa y el foyer antes de entrar al camerino.',
        secret: 'ROL DE JUGADOR/A 2 (INOCENTE): Trabajas en equipo con el Jugador/a 1 para analizar todas las pistas del camerino y los sospechosos. Al examinar la copa de cristal tallado de Bellini percibiste un intenso olor a almendras amargas mezclado con la quinina del agua tónica.',
        knowsAboutOthers: [
          'Sabes que Don Gonzalo de la Torre no salió del salón de fumadores del primer piso durante todo el entreacto.',
          'Al final del Acto III emitirás tu acusación secreta frente a tu pareja para decidir el ganador.'
        ],
        objectives: {
          act1: 'Aporta tus observaciones del camerino y el dictamen del médico de guardia a tu pareja.',
          act2: 'Ayuda a abrir la caja fuerte/agenda cifrada de Bellini y revisa los contratos.',
          act3: 'Debate el tablero de Hilo Rojo y vota en secreto por el culpable real.'
        }
      },
      {
        id: 'c6_3',
        name: 'Don Anselmo Ruiz',
        role: 'Sospechoso Externo · Empresario del Teatro',
        age: 56,
        wardrobe: 'Frac negro impecable, chaleco de seda y leontina de oro.',
        publicBio: 'Propietario y empresario del Gran Teatro Olympia.',
        alibi: 'De 22:10 a 22:35 estuve en la taquilla principal arqueando la recaudación de la noche con el contable.',
        secret: 'ES EL VERDADERO CULPABLE. Hipotecó el Teatro Olympia por 300.000 pesetas con Don Gonzalo de la Torre; Bellini iba a anunciar al final de la función que rompía su contrato para embarcarse hacia Buenos Aires el martes, lo que provocaba el embargo inmediato del edificio. A las 22:18 salió de taquilla, entró en el camerino de Bellini a las 22:22 y vertió estricnina adquirida esa tarde en una botica de la calle Atocha dentro de su copa de agua tónica.',
        knowsAboutOthers: [
          'El contable de taquilla declara que Don Anselmo se ausentó diez minutos exactos entre las 22:18 y las 22:28.',
          'Valentina Soler lo vio salir del camerino de Bellini a las 22:23 guardando un frasquito de cristal en el bolsillo de su chaleco.'
        ],
        objectives: {
          act1: 'Declaración: Asegura que nunca se movió de la taquilla principal.',
          act2: 'Declaración: Si hallan el requerimiento de embargo, alega que pensaba renegociarlo el lunes.',
          act3: 'Declaración: Queda acorralado por el recibo de la botica y el testimonio de Valentina.'
        }
      },
      {
        id: 'c6_4',
        name: 'Valentina Soler',
        role: 'Sospechosa Externa · Primera Vedette',
        age: 26,
        wardrobe: 'Vestido de lentejuelas años 20 y boa de plumas.',
        publicBio: 'Estrella femenina del espectáculo y compañera artística de Bellini.',
        alibi: 'De 22:15 a 22:30 estuve en el cuarto de vestuario ajustándome el tocado final con la modista del teatro.',
        secret: 'Descubrió que Bellini se marchaba a América sin cumplir su promesa de financiarle su propia compañía, pero permaneció en vestuario con la modista salvo un segundo que se asomó al pasillo.',
        knowsAboutOthers: [
          'La modista confirma al minuto la coartada de Valentina.',
          'Al asomarse al pasillo a las 22:23 vio a Don Anselmo Ruiz salir apresurado del camerino de Bellini.'
        ],
        objectives: {
          act1: 'Declaración: Oculta su enfado por la cancelación de su gira conjunta.',
          act2: 'Declaración: Confirma que estuvo con la modista todo el entreacto.',
          act3: 'Declaración: Testigo presencial que sitúa a Don Anselmo en el camerino a las 22:23.'
        }
      },
      {
        id: 'c6_5',
        name: 'Tomás "El Sombra"',
        role: 'Sospechoso Externo · Tramoyista Jefe',
        age: 45,
        wardrobe: 'Camisa de trabajo arremangada, tirantes y gorra de pana.',
        publicBio: 'Jefe de maquinaria escénica y responsable de los trucos de ilusionismo.',
        alibi: 'Estuve en el puente superior de telares revisando los contrapesos desde las 22:12 hasta que se detuvo la función.',
        secret: 'Echó el cerrojo exterior de la caja de espejos del escenario como sabotaje para boicotear el número final en protesta por dos semanas de jornales impagados, pero jamás bajó a los camerinos ni tocó la copa.',
        knowsAboutOthers: [
          'Sus huellas están en el cerrojo de la caja de espejos, pero la estricnina actuó en la copa del camerino antes de que empezara el truco.',
          'Sabía que Don Anselmo no tenía dinero ni para pagar las nóminas de la semana.'
        ],
        objectives: {
          act1: 'Declaración: Niega haber manipulado la caja de espejos.',
          act2: 'Declaración: Confiesa el sabotaje sindical del truco para demostrar que no envenenó a nadie.',
          act3: 'Declaración: Inocente del asesinato.'
        }
      },
      {
        id: 'c6_6',
        name: 'Don Gonzalo de la Torre',
        role: 'Sospechoso Externo · Prestamista del Palco 1',
        age: 61,
        wardrobe: 'Chistera, bastón con empuñadura de plata y monóculo.',
        publicBio: 'Financiero madrileño y acreedor principal del Teatro Olympia.',
        alibi: 'Permanecí en el salón de fumadores del primer piso conversando con el gobernador civil durante todo el entreacto.',
        secret: 'Poseía los pagarés hipotecarios vencidos de Don Anselmo Ruiz por 300.000 pesetas y le advirtió antes de la función que el lunes embargaría el teatro si Bellini abandonaba la compañía.',
        knowsAboutOthers: [
          'Varios testigos distinguidos del foyer confirman que Don Gonzalo no bajó a la planta de bastidores.',
          'Su ultimátum financiero fue el detonante que empujó a Don Anselmo a cometer el crimen.'
        ],
        objectives: {
          act1: 'Declaración: Muestra indiferencia aristocrática desde el palco.',
          act2: 'Declaración: Reconoce la deuda hipotecaria de Don Anselmo Ruiz.',
          act3: 'Declaración: Coartada pública verificada.'
        }
      }
    ],
    crimeSceneRooms: [
      {
        id: 'camerino_ol',
        name: 'Camerino Principal de Bellini',
        clueTitle: 'Copa de tónica y caja fuerte 1928',
        detail: 'Sobre el tocador reposa la copa tallada con sedimento amargo de quinina y estricnina. Junto al espejo está la caja fuerte privada con la placa conmemorativa de inauguración del teatro: "1928".'
      },
      {
        id: 'escenario_ol',
        name: 'Escenario y Caja de Espejos',
        clueTitle: 'Cerrojo exterior trabado',
        detail: 'La caja de desaparición tiene el pasador exterior echado con fuerza, pero no hay rastros de veneno en el escenario; fue un sabotaje mecánico de tramoya.'
      },
      {
        id: 'gerencia_ol',
        name: 'Despacho de Gerencia',
        clueTitle: 'Requerimiento de embargo hipotecario',
        detail: 'Sobre la mesa de Don Anselmo Ruiz hay una notificación notarial de ejecución hipotecaria por 300.000 pesetas firmada por Don Gonzalo de la Torre.'
      },
      {
        id: 'vestuario_ol',
        name: 'Pasillo de Camerinos y Vestuario',
        clueTitle: 'Pañuelo manchado y recibo de botica',
        detail: 'En la papelera del pasillo aparece un recibo de una botica de la calle Atocha por un frasco de estricnina firmado con las iniciales "A. R." a las 17:30.'
      }
    ],
    act1Clues: [
      {
        id: 'p6_1_1',
        type: 'Dictamen Médico',
        title: 'Envenenamiento por estricnina (22:26)',
        content: 'Julián Bellini falleció a las 22:26 tras beber estricnina disuelta en su copa de agua tónica; el sabor amargo natural de la quinina ocultó el veneno.'
      },
      {
        id: 'p6_1_2',
        type: 'Prueba de Escena',
        title: 'Dos incidentes independientes',
        content: 'El sabotaje de la caja de espejos (obra del tramoyista Tomás por impagos) no tuvo relación con el veneno servido en el camerino minutos antes.'
      },
      {
        id: 'p6_1_3',
        type: 'Testimonio de Taquilla',
        title: 'Ausencia de Don Anselmo Ruiz (22:18 - 22:28)',
        content: 'El contable confirma que el empresario salió de taquilla diez minutos justo antes de la muerte de Bellini.'
      },
      {
        id: 'p6_1_4',
        type: 'Programa de Mano',
        title: 'Contraseña de la caja fuerte (1928)',
        content: 'En el programa oficial del estreno figura el año de inauguración de la temporada: 1928, clave de la caja privada de Bellini.'
      }
    ],
    victimPhone: {
      owner: 'Julián Bellini (Archivo Cifrado de Camerino)',
      wallpaperText: 'Gran Teatro Olympia · 1928',
      chats: [
        {
          sender: 'Don Anselmo Ruiz (Empresario)',
          time: '21:10',
          messages: [
            { from: 'other', text: 'Julián, te suplico que no firmes con el Teatro Colón de Buenos Aires. Si te marchas esta semana, el prestamista me embarga el edificio.', time: '21:05' },
            { from: 'victim', text: 'Lo siento, Anselmo. Mi vapor zarpa el martes y al terminar el tercer acto anuncio mi despedida al público.', time: '21:10' }
          ]
        },
        {
          sender: 'Valentina Soler (Vedette)',
          time: '20:40',
          messages: [
            { from: 'other', text: 'Me has engañado con lo de nuestra compañía propia. No pienso dirigirte la palabra.', time: '20:40' }
          ]
        },
        {
          sender: 'Tomás "El Sombra"',
          time: '20:15',
          messages: [
            { from: 'other', text: 'Señor Bellini, si gerencia no paga los jornales atrasados hoy, esta noche no responde la tramoya.', time: '20:15' }
          ]
        }
      ],
      photos: [
        {
          title: 'Contrato Teatro Colón · Buenos Aires',
          caption: 'Contrato firmado por Julián Bellini con adelanto de 150.000 pesetas para estrenar en Argentina el mes próximo.'
        }
      ],
      notes: [
        {
          title: 'Constancia autógrafa (21:45)',
          content: 'Dejo escrito que Don Anselmo Ruiz me ha amenazado en el pasillo con impedir por cualquier medio que salga vivo de Madrid si rompo nuestro contrato.'
        }
      ],
      voicemail: {
        from: 'Declaración de la Modista y Valentina',
        duration: '0:20',
        transcript: '"A las 22:23 vi perfectamente a Don Anselmo Ruiz salir del camerino del señor Bellini limpiándose los dedos con un pañuelo blanco."'
      }
    },
    act2Clues: [
      {
        id: 'p6_2_1',
        type: 'Comprobante de Botica',
        title: 'Compra de estricnina en calle Atocha',
        content: 'Registro de venta de preparado concentrado de estricnina adquirido a las 17:30 por A. R. (Anselmo Ruiz) alegando desratización del sótano.'
      },
      {
        id: 'p6_2_2',
        type: 'Documento Notarial',
        title: 'Ejecución de hipoteca (300.000 pesetas)',
        content: 'Demuestra que Don Anselmo perdía todo su patrimonio el lunes si Bellini abandonaba el espectáculo.'
      }
    ],
    act3Twist: {
      headline: 'ÚLTIMA HORA: Hallazgo en el bolsillo de Don Anselmo Ruiz',
      description: 'Al registrar el chaleco de Don Anselmo Ruiz aparece un diminuto frasco de cristal vacío con etiqueta de la botica de Atocha y restos de estricnina idénticos a los de la copa de Bellini.'
    },
    timelineEvents: [
      { id: 'o1', time: '17:30', label: 'Don Anselmo Ruiz compra estricnina en una botica de la calle Atocha.' },
      { id: 'o2', time: '21:10', label: 'Bellini confirma a Don Anselmo que tras el tercer acto anunciará su marcha a Buenos Aires.' },
      { id: 'o3', time: '22:18', label: 'Don Anselmo abandona la taquilla principal durante diez minutos.' },
      { id: 'o4', time: '22:22', label: 'Don Anselmo entra en el camerino principal y vierte la estricnina en la copa de tónica.' },
      { id: 'o5', time: '22:26', label: 'Bellini bebe su copa antes de salir a escena y fallece en el camerino.' }
    ],
    solution: {
      culpritId: 'c6_3',
      culpritName: 'Don Anselmo Ruiz (Empresario del Teatro Olympia)',
      weapon: 'Estricnina disuelta en la copa de agua tónica del camerino principal',
      motive: 'Impedir que Bellini anunciara su partida a Buenos Aires y provocara el embargo hipotecario inmediato del teatro por 300.000 pesetas.',
      fullExplanation: `Acorralado por las deudas hipotecarias con el prestamista Don Gonzalo de la Torre, Don Anselmo Ruiz sabía que si Julián Bellini anunciaba su marcha a Buenos Aires al finalizar el tercer acto, el Teatro Olympia sería embargado el lunes. Aprovechando el entreacto, salió de taquilla a las 22:18, entró en el camerino principal a las 22:22 y vertió estricnina adquirida esa tarde en su copa de tónica, camuflando su sabor con la quinina.`
    }
  }
];

// ============================================================================
// COMPONENTE PRINCIPAL: EL CLUB DEL MISTERIO
// ============================================================================
export default function App() {
  // Estados globales de navegación y partida
  const [screen, setScreen] = useState('home'); // 'home' | 'lobby' | 'game' | 'accusation'
  const [homeModeTab, setHomeModeTab] = useState('couple'); // 'couple' | 'group'
  const [selectedCase, setSelectedCase] = useState(CASES_DATA[4]);
  const [audioOn, setAudioOn] = useState(false);

  // Estado de roles y dossiers secretos
  const [selectedCharForModal, setSelectedCharForModal] = useState(null);
  const [dossierUnlocked, setDossierUnlocked] = useState(false);
  const [viewedCharacters, setViewedCharacters] = useState({});

  // Estado del Tablero de Investigación (Actos 1, 2, 3)
  const [currentAct, setCurrentAct] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showHostGuide, setShowHostGuide] = useState(false);
  const [guideTab, setGuideTab] = useState('couple'); // 'couple' | 'group'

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

  // Estado de Acusación Final y Resolución (Modo Grupo)
  const [accusedCulprit, setAccusedCulprit] = useState('');
  const [accusedWeapon, setAccusedWeapon] = useState('');
  const [accusedMotive, setAccusedMotive] = useState('');
  const [accusationSubmitted, setAccusationSubmitted] = useState(false);

  // Estado de Acusación Secreta en Dos Turnos (Modo Pareja Cooperativo + Ganador)
  const [coupleStep, setCoupleStep] = useState(1); // 1 (P1) | 2 (Pass Screen) | 3 (P2) | 4 (Final Verdict)
  const [p1Alias, setP1Alias] = useState('Jugador/a 1');
  const [p2Alias, setP2Alias] = useState('Jugador/a 2');
  const [p1Culprit, setP1Culprit] = useState('');
  const [p1Weapon, setP1Weapon] = useState('');
  const [p1Motive, setP1Motive] = useState('');
  const [p2Culprit, setP2Culprit] = useState('');
  const [p2Weapon, setP2Weapon] = useState('');
  const [p2Motive, setP2Motive] = useState('');

  // Inyección automática de Tailwind CSS vía CDN
  useEffect(() => {
    try {
      if (!document.querySelector('script[src="https://cdn.tailwindcss.com"]')) {
        const script = document.createElement('script');
        script.src = 'https://cdn.tailwindcss.com';
        script.async = true;
        document.head.appendChild(script);
      }
    } catch (e) {}
  }, []);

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
    const shuffled = [...caseObj.timelineEvents].sort(() => Math.random() - 0.5);
    setUserTimelineOrder(shuffled);
    setTimelineChecked(false);
    // Reiniciar acusación grupo
    setAccusedCulprit('');
    setAccusedWeapon('');
    setAccusedMotive('');
    setAccusationSubmitted(false);
    // Reiniciar acusación pareja
    setCoupleStep(1);
    setP1Culprit('');
    setP1Weapon('');
    setP1Motive('');
    setP2Culprit('');
    setP2Weapon('');
    setP2Motive('');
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

  // Calcular puntuación final (Modo Grupo)
  const calculateScore = () => {
    let score = 0;
    if (accusedCulprit === selectedCase.solution.culpritId) score += 50;
    if (accusedWeapon.trim().length > 4) score += 25;
    if (accusedMotive.trim().length > 4) score += 25;
    return score;
  };

  // Evaluar ganador final en Modo Pareja (Cooperativo + Ganador)
  const evaluateCoupleWinner = () => {
    const realId = selectedCase.solution.culpritId;
    const p1Right = p1Culprit === realId;
    const p2Right = p2Culprit === realId;

    const p1Score =
      (p1Right ? 60 : 0) +
      (p1Weapon.trim().length > 4 ? 20 : 0) +
      (p1Motive.trim().length > 4 ? 20 : 0);
    const p2Score =
      (p2Right ? 60 : 0) +
      (p2Weapon.trim().length > 4 ? 20 : 0) +
      (p2Motive.trim().length > 4 ? 20 : 0);

    let headline = '';
    if (p1Right && !p2Right) {
      headline = `¡Ganador/a: ${p1Alias}! Señaló al verdadero culpable.`;
    } else if (!p1Right && p2Right) {
      headline = `¡Ganador/a: ${p2Alias}! Señaló al verdadero culpable.`;
    } else if (p1Right && p2Right) {
      if (p1Score > p2Score) {
        headline = `¡Doble acierto! Gana ${p1Alias} por mayor precisión en método y móvil (${p1Score}% vs ${p2Score}%).`;
      } else if (p2Score > p1Score) {
        headline = `¡Doble acierto! Gana ${p2Alias} por mayor precisión en método y móvil (${p2Score}% vs ${p1Score}%).`;
      } else {
        headline = `¡Empate magistral! Ambos acertasteis al culpable y completasteis la deducción (${p1Score}%).`;
      }
    } else {
      headline = 'Ninguno acertó al culpable real, ¡pero habéis resuelto juntos el misterio!';
    }

    return { p1Right, p2Right, p1Score, p2Score, headline };
  };

  // ==========================================================================
  // RENDERIZADO: CABECERA GLOBAL + MODAL DE REGLAS EN 2 PESTAÑAS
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
              {screen === 'home'
                ? 'Archivo Confidencial'
                : selectedCase.mode === 'couple'
                ? 'Modo Cooperativo · 2 Jugadores'
                : 'Modo Grupo · + de 2 Jugadores'}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setGuideTab(screen === 'home' ? homeModeTab : selectedCase.mode);
              setShowHostGuide(!showHostGuide);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#14161d] hover:border-[#d4af37]/40 text-xs text-gray-300 flex items-center gap-1.5 transition"
            title="Guía y Reglas de Juego"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Guía / Reglas</span>
          </button>

          <button
            onClick={toggleAudio}
            className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition ${
              audioOn
                ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#d4af37]'
                : 'border-white/10 bg-[#14161d] text-gray-400 hover:text-white'
            }`}
          >
            {audioOn ? <Volume2 className="w-3.5 h-3.5 animate-pulse" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{audioOn ? 'Atmósfera ON' : 'Sonido'}</span>
          </button>
        </div>
      </div>

      {/* Modal desplegable de Guía y Reglas con dos pestañas */}
      {showHostGuide && (
        <div className="max-w-5xl mx-auto mt-3 p-4 sm:p-5 rounded-xl bg-[#14161d] border border-[#d4af37]/40 shadow-2xl text-sm text-gray-300">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h4 className="font-serif text-[#d4af37] font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Manual de Reglas y Ritmo de Juego
            </h4>
            <button onClick={() => setShowHostGuide(false)} className="text-xs text-gray-400 hover:text-white">
              Cerrar ✕
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setGuideTab('couple')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition ${
                guideTab === 'couple'
                  ? 'bg-[#d4af37] text-[#0b0c10] border-[#d4af37]'
                  : 'bg-black/40 text-gray-300 border-white/10 hover:border-white/30'
              }`}
            >
              <Heart className="w-3.5 h-3.5" /> Reglas Modo Cooperativo (2 Jugadores / Pareja)
            </button>
            <button
              onClick={() => setGuideTab('group')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition ${
                guideTab === 'group'
                  ? 'bg-[#9e1b32] text-white border-[#d4af37]/50'
                  : 'bg-black/40 text-gray-300 border-white/10 hover:border-white/30'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> Reglas + de 2 Jugadores (Grupo)
            </button>
          </div>

          {guideTab === 'couple' ? (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-black/40 border border-[#d4af37]/30">
                <strong className="text-[#d4af37] block mb-1">1. Roles de Pareja</strong>
                Vosotros dos asumís los dos roles principales de investigación (Jugador 1 y Jugador 2). Ninguno de vosotros dos es el asesino.
              </div>
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <strong className="text-[#d4af37] block mb-1">2. Investigación 100% Cooperativa</strong>
                Compartís en voz alta las pistas de cada estancia, los dossiers de los 4 sospechosos externos, el móvil de la víctima y el tablero de Hilo Rojo.
              </div>
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <strong className="text-[#d4af37] block mb-1">3. Culpable Externo</strong>
                El asesino real es uno de los cuatro personajes externos del entorno del caso. Debéis descartar coartadas juntos.
              </div>
              <div className="p-3 rounded-lg bg-[#9e1b32]/20 border border-[#9e1b32]/50">
                <strong className="text-[#f5b7c2] block mb-1">4. Acusación Secreta y Ganador</strong>
                Al final votáis en secreto en dos turnos privados. Gana quien acierte al culpable (y desempata quien detalle mejor método y móvil).
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                <strong className="text-[#d4af37] block mb-1">1. Aperitivo (25 min)</strong>
                Repartid los 6 personajes. Cada invitado lee su Dossier Secreto en privado y se presenta en su papel.
              </div>
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                <strong className="text-[#d4af37] block mb-1">2. Entrantes · Acto I (40 min)</strong>
                Leed el informe forense, explorad la escena del crimen y debatid las primeras coartadas.
              </div>
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                <strong className="text-[#d4af37] block mb-1">3. Principal · Acto II (45 min)</strong>
                Descubrid el PIN de 4 dígitos, desbloquead el móvil de la víctima y confrontad sus chats.
              </div>
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                <strong className="text-[#d4af37] block mb-1">4. Postre · Acto III y Veredicto</strong>
                Ordenad el Hilo Rojo, votad al culpable en secreto y leed la resolución completa.
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );

  // ==========================================================================
  // PANTALLA 1: BIBLIOTECA DE CASOS DIVIDIDA EN 2 MODOS CLAROS
  // ==========================================================================
  const renderHome = () => {
    const coupleCases = CASES_DATA.filter((c) => c.mode === 'couple');
    const groupCases = CASES_DATA.filter((c) => c.mode === 'group');
    const visibleCases = homeModeTab === 'couple' ? coupleCases : groupCases;

    return (
      <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#9e1b32]/20 border border-[#9e1b32]/50 text-[#f3b6c0] text-xs uppercase tracking-widest mb-4">
            <Skull className="w-3.5 h-3.5" /> Experiencias de Investigación desde el Móvil
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#f3efe6] leading-tight mb-4">
            Resuelve el crimen.{' '}
            <span className="text-[#d4af37] italic">En pareja o con todo tu grupo.</span>
          </h1>
          <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
            Seis expedientes completos con escenas del crimen interactivas, teléfonos bloqueados por PIN, chats, audios y tablero de Hilo Rojo. Elige el formato de vuestra velada.
          </p>
        </div>

        {/* Selector Visual de los 2 Modos de Juego */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto mb-8">
          <button
            onClick={() => setHomeModeTab('couple')}
            className={`p-5 rounded-2xl border text-left transition-all ${
              homeModeTab === 'couple'
                ? 'bg-gradient-to-br from-[#1b202e] to-[#14161d] border-[#d4af37] shadow-2xl'
                : 'bg-[#14161d]/70 border-white/10 hover:border-white/30'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#d4af37]">
                <Heart className="w-4 h-4" /> Modo Cooperativo · 2 Jugadores
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#d4af37]/20 text-[#d4af37] text-[10px] font-bold">
                2 Casos Pareja
              </span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Investigación 100% cooperativa con pistas, móvil y cronología compartidas, pero acusación final secreta para proclamar un ganador.
            </p>
          </button>

          <button
            onClick={() => setHomeModeTab('group')}
            className={`p-5 rounded-2xl border text-left transition-all ${
              homeModeTab === 'group'
                ? 'bg-gradient-to-br from-[#24131a] to-[#14161d] border-[#9e1b32] shadow-2xl'
                : 'bg-[#14161d]/70 border-white/10 hover:border-white/30'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f5b7c2]">
                <Users className="w-4 h-4" /> Modo + de 2 Jugadores · Grupo
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#9e1b32]/30 text-[#f5b7c2] text-[10px] font-bold">
                4 Casos Cena
              </span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              De 4 a 6 jugadores alrededor de la mesa con dossiers secretos anti-miradas donde uno de vuestros amigos es el culpable.
            </p>
          </button>
        </div>

        {/* Bloque destacado de Reglas Especiales para Parejas */}
        {homeModeTab === 'couple' && (
          <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/40 p-5 sm:p-6 mb-8 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#d4af37] flex items-center gap-2">
                <Trophy className="w-5 h-5" /> Reglas Especiales para Parejas (Cooperativo + Ganador)
              </h2>
              <button
                onClick={() => {
                  setGuideTab('couple');
                  setShowHostGuide(true);
                }}
                className="text-xs text-[#d4af37] underline"
              >
                Abrir guía detallada
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-200">
              <div className="p-3.5 rounded-xl bg-black/45 border border-white/10">
                <strong className="text-[#d4af37] block mb-1">1. Equipo en la Investigación</strong>
                Compartís en voz alta todas las pruebas de las estancias, los dossiers, el móvil de la víctima y el tablero de Hilo Rojo.
              </div>
              <div className="p-3.5 rounded-xl bg-black/45 border border-white/10">
                <strong className="text-white block mb-1">2. Culpable entre los Externos</strong>
                Ninguno de los dos miembros de la pareja es el asesino: el culpable real es uno de los 4 sospechosos externos del entorno.
              </div>
              <div className="p-3.5 rounded-xl bg-[#9e1b32]/20 border border-[#9e1b32]/50">
                <strong className="text-[#f5b7c2] block mb-1">3. Voto Final Secreto y Ganador</strong>
                Al llegar al veredicto votáis en secreto en dos turnos privados. Gana quien acierte al culpable (y desempata el detalle de método/móvil).
              </div>
            </div>
          </div>
        )}

        {/* Cuadrícula de los Expedientes del Modo Seleccionado */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleCases.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-2xl bg-[#14161d] border border-white/10 hover:border-[#d4af37]/60 p-6 transition-all duration-300 flex flex-col justify-between shadow-xl overflow-hidden"
            >
              <div className="absolute -right-6 -top-6 opacity-5 group-hover:opacity-10 transition">
                <Fingerprint className="w-40 h-40 text-[#d4af37]" />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded bg-[#9e1b32]/25 border border-[#9e1b32]/50 text-[#f5b7c2] text-xs font-bold tracking-wider">
                    {item.number}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#d4af37]" /> {item.actsLabel}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#d4af37] uppercase tracking-wider mb-1">
                  <MapPin className="w-3.5 h-3.5" /> {item.location}
                </div>

                <h2 className="font-serif text-2xl font-bold text-[#f3efe6] mb-2 group-hover:text-[#d4af37] transition">
                  {item.title}
                </h2>

                <p className="text-sm text-gray-300 font-medium mb-3">{item.subtitle}</p>
                <p className="text-xs text-gray-400 leading-relaxed line-clamp-3 mb-6">
                  {item.prologue}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    {item.mode === 'couple' ? (
                      <>
                        <Heart className="w-3.5 h-3.5 text-[#d4af37]" /> 2 jug. (Pareja)
                      </>
                    ) : (
                      <>
                        <Users className="w-3.5 h-3.5 text-[#d4af37]" /> 4–6 jug.
                      </>
                    )}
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
  };

  // ==========================================================================
  // PANTALLA 2: SALA DE REPARTO DE PERSONAJES Y AMBIENTACIÓN
  // ==========================================================================
  const renderLobby = () => {
    const isCouple = selectedCase.mode === 'couple';

    return (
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
            {isCouple
              ? 'Modo Pareja · Roles Investigadores y Sospechosos Externos'
              : 'Fase 1 · Ambientación y Roles Secretos'}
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
              {audioOn ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {audioOn ? 'Pausar ambiente sonoro' : 'Activar atmósfera sonora'}
            </button>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-black/40 border-l-4 border-[#9e1b32] text-gray-200 text-sm sm:text-base leading-relaxed font-serif italic">
            “{selectedCase.prologue}”
          </div>

          <p className="mt-4 text-xs text-gray-400 flex items-center gap-2">
            <Info className="w-4 h-4 text-[#d4af37] shrink-0" />
            {isCouple
              ? 'Modo Cooperativo (2 Jugadores): Leed el prólogo juntos. Los 2 primeros personajes son vuestros roles investigadores; los otros 4 son los sospechosos externos entre los que se esconde el culpable.'
              : 'Instrucción: Leed este prólogo en voz alta. Después, cada jugador elige uno de los 6 sospechosos y consulta su Dossier Secreto sin que los demás miren la pantalla.'}
          </p>
        </div>

        {/* Cuadrícula de Personajes / Roles */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#f3efe6] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#d4af37]" />
            {isCouple
              ? 'Roles de la Pareja (2) y Sospechosos Externos (4)'
              : 'Los 6 Sospechosos'}
          </h2>
          <span className="text-xs text-gray-400">
            Expedientes consultados: {Object.keys(viewedCharacters).length} / {selectedCase.characters.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {selectedCase.characters.map((char, idx) => {
            const isRead = !!viewedCharacters[char.id];
            const isCouplePlayerRole = isCouple && idx < 2;

            return (
              <div
                key={char.id}
                className={`rounded-xl border p-5 transition flex flex-col justify-between ${
                  isCouplePlayerRole
                    ? 'bg-gradient-to-b from-[#1b2234] to-[#14161d] border-[#d4af37]/60'
                    : isRead
                    ? 'bg-[#14161d]/70 border-[#d4af37]/40'
                    : 'bg-[#14161d] border-white/10 hover:border-[#d4af37]/50'
                }`}
              >
                <div>
                  {isCouple && (
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-2 ${
                        isCouplePlayerRole
                          ? 'bg-[#d4af37]/20 text-[#d4af37]'
                          : 'bg-white/10 text-gray-300'
                      }`}
                    >
                      {isCouplePlayerRole ? 'Rol Jugador/a (Pareja)' : 'Sospechoso Externo'}
                    </span>
                  )}

                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-[#f3efe6]">{char.name}</h3>
                      <p className="text-xs text-[#d4af37] font-medium">{char.role} · {char.age} años</p>
                    </div>
                    {isRead && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[10px] flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Listo
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed mb-3">{char.publicBio}</p>

                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 text-[11px] text-gray-400 mb-4">
                    <strong className="text-gray-200">Vestuario / Perfil:</strong> {char.wardrobe}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedCharForModal(char);
                    setDossierUnlocked(isCouple);
                    if (isCouple) {
                      setViewedCharacters((prev) => ({ ...prev, [char.id]: true }));
                    }
                  }}
                  className="w-full py-2.5 px-3 rounded-lg bg-[#9e1b32]/25 hover:bg-[#9e1b32]/40 border border-[#9e1b32]/60 text-[#f8c4cd] text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {isCouple ? 'Abrir ficha de investigación' : 'Ver mi Dossier Secreto'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Botón para iniciar la investigación */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-[#14161d] via-[#1c161d] to-[#14161d] border border-[#d4af37]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#f3efe6]">
              {isCouple
                ? '¿Listos para investigar juntos este misterio?'
                : '¿Todos conocen ya su papel y su secreto?'}
            </h3>
            <p className="text-xs text-gray-400">
              Pasad al Tablero de Investigación para abrir el Acto I, inspeccionar la escena y analizar las primeras pruebas.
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
                    Asegúrate de que nadie más está mirando esta pantalla. Aquí descubrirás tu coartada, tu secreto oculto y si eres inocente o el asesino.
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
                        setViewedCharacters((prev) => ({ ...prev, [selectedCharForModal.id]: true }));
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
                      <p className="text-xs text-gray-400">{selectedCharForModal.role}</p>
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
                        Coartada Declarada
                      </h4>
                      <p className="text-gray-200 leading-relaxed">{selectedCharForModal.alibi}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#9e1b32]/15 border border-[#9e1b32]/50">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#f5b7c2] mb-1">
                        {isCouple ? 'Información Confidencial del Expediente' : 'Tu Secreto Oculto (¡No lo confieses fácilmente!)'}
                      </h4>
                      <p className="text-gray-100 leading-relaxed">{selectedCharForModal.secret}</p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-black/40 border border-[#d4af37]/30">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
                        Indicios y Conexiones con el Entorno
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
                        Desarrollo por Actos
                      </h4>
                      <div className="space-y-1.5 text-xs text-gray-300">
                        <p><strong className="text-white">Acto I:</strong> {selectedCharForModal.objectives.act1}</p>
                        <p><strong className="text-white">Acto II:</strong> {selectedCharForModal.objectives.act2}</p>
                        <p><strong className="text-white">Acto III:</strong> {selectedCharForModal.objectives.act3}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex justify-end">
                    <button
                      onClick={() => setSelectedCharForModal(null)}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#d4af37] text-[#0b0c10] font-bold text-sm"
                    >
                      Entendido, cerrar ficha
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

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
              {selectedCase.mode === 'couple'
                ? 'Acto I · Investigación Cooperativa de Escena'
                : 'Acto I · Aperitivo y Entrantes (40 min)'}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3efe6] mt-1">
              La Escena del Crimen y Primeros Indicios
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              {selectedCase.mode === 'couple'
                ? 'Examinad juntos cada estancia del plano y analizad las 4 pruebas iniciales para descartar coartadas.'
                : 'Explorad cada estancia del plano y revisad las 4 pruebas iniciales. Cada sospechoso debe explicar dónde estaba a la hora del crimen.'}
            </p>
          </div>

          {/* Plano Interactivo de la Escena */}
          <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/30 p-5 sm:p-6">
            <h3 className="font-serif text-lg font-bold text-[#d4af37] mb-3 flex items-center gap-2">
              <Compass className="w-5 h-5" /> Plano Interactivo: {selectedCase.location}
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
                  <Search className="w-3.5 h-3.5" /> Hallazgo en {selectedRoom.name}: {selectedRoom.clueTitle}
                </div>
                <p className="text-sm text-gray-200 leading-relaxed">{selectedRoom.detail}</p>
              </div>
            )}
          </div>

          {/* Pruebas Documentales del Acto I */}
          <div>
            <h3 className="font-serif text-lg font-bold text-[#f3efe6] mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#d4af37]" /> Expediente de Pruebas · Acto I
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
              Avanzar al Acto II (El Dispositivo de la Víctima) <ChevronRight className="w-4 h-4" />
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
              {selectedCase.mode === 'couple'
                ? 'Acto II · Desbloqueo Cooperativo y Peritajes'
                : 'Acto II · Plato Principal (45 min)'}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3efe6] mt-1">
              El Dispositivo de la Víctima y Contradicciones
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Habéis recuperado el terminal personal de {selectedCase.victimPhone.owner}. Introducid el código PIN de 4 dígitos oculto en las pistas del Acto I.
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
                      <p className="text-xs text-gray-400">{selectedCase.victimPhone.owner}</p>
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
                        <p className="text-[11px] text-red-400 mb-2">Código incorrecto</p>
                      )}
                    </div>

                    {/* Teclado numérico */}
                    <div className="grid grid-cols-3 gap-2.5 max-w-[220px] mx-auto">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, i) => {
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
                        {showPinHint ? 'Ocultar pista del PIN' : '¿Atascados? Ver pista del PIN'}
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
                      <span className="text-[11px] text-gray-400">{selectedCase.victimPhone.owner}</span>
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
                              Chat con {selectedCase.victimPhone.chats[activeChatIndex].sender}
                            </p>
                            {selectedCase.victimPhone.chats[activeChatIndex].messages.map((m, i) => (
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
                          <h5 className="text-xs font-bold text-[#d4af37]">Galería Reciente</h5>
                          {selectedCase.victimPhone.photos.map((ph, i) => (
                            <div key={i} className="p-3 rounded-xl bg-black/60 border border-[#d4af37]/30">
                              <div className="h-24 rounded-lg bg-gradient-to-br from-[#9e1b32]/30 to-black flex items-center justify-center mb-2 border border-white/10">
                                <ImageIcon className="w-8 h-8 text-[#d4af37]" />
                              </div>
                              <p className="text-xs font-bold text-white mb-1">{ph.title}</p>
                              <p className="text-[11px] text-gray-300 leading-relaxed">{ph.caption}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {phoneAppTab === 'notes' && (
                        <div className="space-y-3">
                          <h5 className="text-xs font-bold text-amber-400">Notas Privadas</h5>
                          {selectedCase.victimPhone.notes.map((n, i) => (
                            <div key={i} className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30">
                              <p className="text-xs font-bold text-amber-200 mb-1">{n.title}</p>
                              <p className="text-xs text-gray-200 whitespace-pre-line leading-relaxed">
                                {n.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {phoneAppTab === 'voicemail' && (
                        <div className="space-y-3">
                          <h5 className="text-xs font-bold text-sky-400">Buzón de Voz (1 mensaje)</h5>
                          <div className="p-3 rounded-xl bg-sky-950/20 border border-sky-500/30">
                            <div className="flex items-center justify-between text-xs text-sky-300 font-bold mb-2">
                              <span>{selectedCase.victimPhone.voicemail.from}</span>
                              <span>{selectedCase.victimPhone.voicemail.duration}</span>
                            </div>
                            <button
                              onClick={() => audioEngine.playTone(440, 0.4)}
                              className="w-full py-1.5 mb-2 rounded bg-sky-500/20 text-sky-300 text-xs flex items-center justify-center gap-1.5"
                            >
                              <Play className="w-3 h-3" /> Reproducir nota de voz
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
                        { id: 'voicemail', icon: Voicemail, label: 'Buzón' }
                      ].map((tab) => {
                        const Icon = tab.icon;
                        return (
                          <button
                            key={tab.id}
                            onClick={() => setPhoneAppTab(tab.id)}
                            className={`flex flex-col items-center gap-1 py-1 rounded-lg ${
                              phoneAppTab === tab.id ? 'text-[#d4af37] bg-white/5' : 'text-gray-400'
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
                <ShieldAlert className="w-5 h-5 text-[#9e1b32]" /> Informes Periciales · Acto II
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
                  <p className="text-sm text-gray-300 leading-relaxed">{clue.content}</p>
                </div>
              ))}

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-xs text-gray-400">
                <strong className="text-[#d4af37] block mb-1">
                  {selectedCase.mode === 'couple'
                    ? 'Cruce de Evidencias en Pareja:'
                    : 'Ronda de Interrogatorio Cruzado:'}
                </strong>
                {selectedCase.mode === 'couple'
                  ? 'Comparad los mensajes del dispositivo desbloqueado con los informes periciales para ir formando vuestra hipótesis secreta antes del Acto III.'
                  : 'Con los mensajes del móvil de la víctima sobre la mesa, varios sospechosos ya no pueden sostener sus mentiras iniciales. ¡Exigid explicaciones antes de pasar al Acto III!'}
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
              Avanzar al Acto III (El Giro Final) <ChevronRight className="w-4 h-4" />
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
              <AlertTriangle className="w-4 h-4 text-[#d4af37]" /> {selectedCase.act3Twist.headline}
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
                  Coloca los 5 acontecimientos clave en orden cronológico exacto (del primero al último) para comprobar vuestra reconstrucción.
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
                const isCorrectPos = selectedCase.timelineEvents[index]?.id === ev.id;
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
                      <p className="text-xs sm:text-sm text-gray-200">{ev.label}</p>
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
                setCoupleStep(1);
                setScreen('accusation');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#9e1b32] to-[#741123] border border-[#d4af37]/50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-2xl hover:brightness-110 transition"
            >
              <Scale className="w-4 h-4 text-[#d4af37]" />
              {selectedCase.mode === 'couple'
                ? 'Pasar a la Acusación Secreta en Pareja'
                : 'Ir a la Hoja de Acusación Final'}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // ==========================================================================
  // PANTALLA 4: HOJA DE ACUSACIÓN Y RESOLUCIÓN COMPLETA
  // (DUAL EN 2 TURNOS SECRETOS PARA PAREJA vs GRUPAL PARA +2 JUGADORES)
  // ==========================================================================
  const renderAccusationAndResolution = () => {
    // ------------------------------------------------------------------------
    // RAMA A: MODO COOPERATIVO EN PAREJA (DOS TURNOS SECRETOS + GANADOR)
    // ------------------------------------------------------------------------
    if (selectedCase.mode === 'couple') {
      const outcome = evaluateCoupleWinner();
      const externalSuspects = selectedCase.characters.slice(2);

      return (
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
          {coupleStep === 1 && (
            <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/45 p-6 sm:p-8 shadow-2xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#d4af37]/20 text-[#d4af37] text-xs font-bold uppercase tracking-wider">
                  Turno Secreto 1 de 2
                </span>
                <span className="text-xs text-gray-400">
                  Asegúrate de que tu pareja no mire la pantalla
                </span>
              </div>

              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3efe6]">
                  Veredicto Secreto · {p1Alias}
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-1">
                  Habéis investigado juntos, pero ahora toca competir: registra tu hipótesis secreta sobre quién de los sospechosos externos es el culpable.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-1.5">
                  Tu nombre o alias
                </label>
                <input
                  type="text"
                  value={p1Alias}
                  onChange={(e) => setP1Alias(e.target.value)}
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm font-bold text-[#d4af37] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
                  1. ¿Quién es el verdadero culpable?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {externalSuspects.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setP1Culprit(c.id)}
                      className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                        p1Culprit === c.id
                          ? 'bg-[#d4af37]/25 border-[#d4af37] text-white'
                          : 'bg-black/40 border-white/10 text-gray-300 hover:border-white/30'
                      }`}
                    >
                      <UserCheck className="w-4 h-4 text-[#d4af37] shrink-0" />
                      <div>
                        <span className="block text-sm font-bold">{c.name}</span>
                        <span className="block text-[11px] text-gray-400">{c.role}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
                  2. ¿Cuál fue el arma o método exacto? (Cuenta para desempate)
                </label>
                <input
                  type="text"
                  value={p1Weapon}
                  onChange={(e) => setP1Weapon(e.target.value)}
                  placeholder="Describe cómo se cometió el crimen..."
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#d4af37] mb-2">
                  3. ¿Cuál fue el móvil del crimen? (Cuenta para desempate)
                </label>
                <textarea
                  rows={2}
                  value={p1Motive}
                  onChange={(e) => setP1Motive(e.target.value)}
                  placeholder="Explica por qué tuvo que matar a la víctima..."
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-between">
                <button
                  onClick={() => setScreen('game')}
                  className="px-4 py-3 rounded-xl border border-white/15 text-xs text-gray-300"
                >
                  ← Revisar pistas antes de votar
                </button>
                <button
                  disabled={!p1Culprit}
                  onClick={() => {
                    audioEngine.playTone(540, 0.2);
                    setCoupleStep(2);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b59024] text-[#0b0c10] font-bold text-sm disabled:opacity-40 shadow-xl"
                >
                  Ocultar mi voto y pasar turno →
                </button>
              </div>
            </div>
          )}

          {coupleStep === 2 && (
            <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/50 p-8 sm:p-12 text-center shadow-2xl space-y-5">
              <div className="w-16 h-16 rounded-full bg-[#9e1b32]/25 border border-[#9e1b32] flex items-center justify-center mx-auto">
                <EyeOff className="w-8 h-8 text-[#d4af37]" />
              </div>
              <span className="text-xs uppercase tracking-widest text-[#d4af37] font-bold">
                PANTALLA ANTI-MIRADAS · CAMBIO DE TURNO
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Acusación de {p1Alias} bloqueada en secreto
              </h2>
              <p className="text-sm text-gray-300 max-w-md mx-auto leading-relaxed">
                Entrega ahora el dispositivo a <strong>{p2Alias}</strong> para que registre su propia hipótesis secreta sin ver tu elección.
              </p>
              <button
                onClick={() => setCoupleStep(3)}
                className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#9e1b32] to-[#741123] border border-[#d4af37]/50 text-white font-bold text-sm shadow-xl"
              >
                Soy {p2Alias} · Abrir mi turno secreto
              </button>
            </div>
          )}

          {coupleStep === 3 && (
            <div className="rounded-2xl bg-[#14161d] border border-[#9e1b32]/60 p-6 sm:p-8 shadow-2xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#9e1b32]/30 text-[#f5b7c2] text-xs font-bold uppercase tracking-wider">
                  Turno Secreto 2 de 2
                </span>
                <span className="text-xs text-gray-400">
                  Voto privado de {p2Alias}
                </span>
              </div>

              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3efe6]">
                  Veredicto Secreto · {p2Alias}
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-1">
                  Elige en secreto quién crees que cometió el asesinato y detalla método y móvil para desempatar en caso de doble acierto.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#f5b7c2] mb-1.5">
                  Tu nombre o alias
                </label>
                <input
                  type="text"
                  value={p2Alias}
                  onChange={(e) => setP2Alias(e.target.value)}
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm font-bold text-[#f5b7c2] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#f5b7c2] mb-2">
                  1. ¿Quién es el verdadero culpable?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {externalSuspects.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setP2Culprit(c.id)}
                      className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                        p2Culprit === c.id
                          ? 'bg-[#9e1b32]/40 border-[#d4af37] text-white'
                          : 'bg-black/40 border-white/10 text-gray-300 hover:border-white/30'
                      }`}
                    >
                      <UserCheck className="w-4 h-4 text-[#d4af37] shrink-0" />
                      <div>
                        <span className="block text-sm font-bold">{c.name}</span>
                        <span className="block text-[11px] text-gray-400">{c.role}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#f5b7c2] mb-2">
                  2. ¿Cuál fue el arma o método exacto? (Cuenta para desempate)
                </label>
                <input
                  type="text"
                  value={p2Weapon}
                  onChange={(e) => setP2Weapon(e.target.value)}
                  placeholder="Describe cómo se cometió el crimen..."
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#f5b7c2] mb-2">
                  3. ¿Cuál fue el móvil del crimen? (Cuenta para desempate)
                </label>
                <textarea
                  rows={2}
                  value={p2Motive}
                  onChange={(e) => setP2Motive(e.target.value)}
                  placeholder="Explica por qué tuvo que matar a la víctima..."
                  className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  disabled={!p2Culprit}
                  onClick={() => {
                    audioEngine.playTone(680, 0.35);
                    setCoupleStep(4);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b59024] text-[#0b0c10] font-bold text-sm disabled:opacity-40 shadow-xl"
                >
                  Abrir Sobre Oficial y Proclamar Ganador
                </button>
              </div>
            </div>
          )}

          {coupleStep === 4 && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#d4af37]/60 bg-gradient-to-b from-[#1b2234] to-[#14161d] p-6 sm:p-8 text-center shadow-2xl">
                <Trophy className="w-12 h-12 text-[#d4af37] mx-auto mb-3" />
                <span className="text-xs uppercase tracking-widest text-[#d4af37] font-bold">
                  Desenlace del Duelo Cooperativo en Pareja
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-2 mb-2">
                  {outcome.headline}
                </h2>
                <p className="text-sm text-gray-300 mb-6">
                  El culpable real de <strong>{selectedCase.title}</strong> es{' '}
                  <span className="text-[#d4af37] font-bold">{selectedCase.solution.culpritName}</span>.
                </p>

                {/* Comparativa frente a frente de ambos votos */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                  <div
                    className={`p-4 rounded-xl border ${
                      outcome.p1Right
                        ? 'bg-emerald-950/35 border-emerald-500/50'
                        : 'bg-black/45 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <strong className="text-[#d4af37] text-base">{p1Alias}</strong>
                      <span className="px-2 py-0.5 rounded bg-black/50 text-xs font-bold text-white">
                        {outcome.p1Score}%
                      </span>
                    </div>
                    <span
                      className={`text-xs font-bold block mb-2 ${
                        outcome.p1Right ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {outcome.p1Right ? '✓ Acertó al culpable real' : '✗ No acertó al culpable'}
                    </span>
                    <p className="text-xs text-gray-200 mb-1">
                      <strong>Acusación:</strong>{' '}
                      {selectedCase.characters.find((c) => c.id === p1Culprit)?.name || '—'}
                    </p>
                    {p1Weapon && (
                      <p className="text-[11px] text-gray-400 mb-1">
                        <strong>Método:</strong> {p1Weapon}
                      </p>
                    )}
                    {p1Motive && (
                      <p className="text-[11px] text-gray-400">
                        <strong>Móvil:</strong> {p1Motive}
                      </p>
                    )}
                  </div>

                  <div
                    className={`p-4 rounded-xl border ${
                      outcome.p2Right
                        ? 'bg-emerald-950/35 border-emerald-500/50'
                        : 'bg-black/45 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <strong className="text-[#f5b7c2] text-base">{p2Alias}</strong>
                      <span className="px-2 py-0.5 rounded bg-black/50 text-xs font-bold text-white">
                        {outcome.p2Score}%
                      </span>
                    </div>
                    <span
                      className={`text-xs font-bold block mb-2 ${
                        outcome.p2Right ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {outcome.p2Right ? '✓ Acertó al culpable real' : '✗ No acertó al culpable'}
                    </span>
                    <p className="text-xs text-gray-200 mb-1">
                      <strong>Acusación:</strong>{' '}
                      {selectedCase.characters.find((c) => c.id === p2Culprit)?.name || '—'}
                    </p>
                    {p2Weapon && (
                      <p className="text-[11px] text-gray-400 mb-1">
                        <strong>Método:</strong> {p2Weapon}
                      </p>
                    )}
                    {p2Motive && (
                      <p className="text-[11px] text-gray-400">
                        <strong>Móvil:</strong> {p2Motive}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Explicación oficial del expediente */}
              <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/40 p-6 sm:p-8 space-y-5">
                <h3 className="font-serif text-xl font-bold text-[#d4af37] border-b border-white/10 pb-3">
                  Reconstrucción Oficial de los Hechos
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                    <span className="block text-[11px] uppercase text-gray-400">Arma / Método</span>
                    <strong className="text-white">{selectedCase.solution.weapon}</strong>
                  </div>
                  <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                    <span className="block text-[11px] uppercase text-gray-400">Móvil del Crimen</span>
                    <strong className="text-white">{selectedCase.solution.motive}</strong>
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
                    <RotateCcw className="w-4 h-4" /> Volver a la Biblioteca de Casos
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // ------------------------------------------------------------------------
    // RAMA B: MODO + DE 2 JUGADORES (HOJA DE ACUSACIÓN GRUPAL ORIGINAL)
    // ------------------------------------------------------------------------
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
                Debatid en grupo o votad antes de abrir el sobre sellado con la solución oficial.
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
                        <span className="block text-sm font-bold">{c.name}</span>
                        <span className="block text-[11px] text-gray-400">{c.role}</span>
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
                  ? '¡Habéis desenmascarado al culpable!'
                  : 'El verdadero asesino escapó a vuestra sospecha...'}
              </h2>
              <p className="text-sm text-gray-300">
                El culpable real de <strong>{selectedCase.title}</strong> es{' '}
                <span className="text-[#d4af37] font-bold">{selectedCase.solution.culpritName}</span>.
              </p>
            </div>

            <div className="rounded-2xl bg-[#14161d] border border-[#d4af37]/40 p-6 sm:p-8 space-y-5">
              <h3 className="font-serif text-xl font-bold text-[#d4af37] border-b border-white/10 pb-3">
                Reconstrucción Oficial de los Hechos
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <span className="block text-[11px] uppercase text-gray-400">Arma / Método</span>
                  <strong className="text-white">{selectedCase.solution.weapon}</strong>
                </div>
                <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <span className="block text-[11px] uppercase text-gray-400">Móvil del Crimen</span>
                  <strong className="text-white">{selectedCase.solution.motive}</strong>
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
                  <RotateCcw className="w-4 h-4" /> Volver a la Biblioteca de Casos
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
      <style>{FALLBACK_NOIR_CSS}</style>
      {renderHeader()}

      <main className="pb-16">
        {screen === 'home' && renderHome()}
        {screen === 'lobby' && renderLobby()}
        {screen === 'game' && renderGameBoard()}
        {screen === 'accusation' && renderAccusationAndResolution()}
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-gray-500">
        El Club del Misterio · Experiencia interactiva para cenas de investigación y parejas
      </footer>
    </div>
  );
}
