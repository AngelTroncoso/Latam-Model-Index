export interface BenchmarkQuestion {
  id: string;
  question: string;
  expected: string;
  choices?: string[];
  dialect_markers?: string[];
  is_held_out?: boolean;
}

export const BENCHMARK_DATASETS: Record<string, BenchmarkQuestion[]> = {
  "bench-choclo-cenia": [
    {
      id: "choclo-cl-1",
      question: "En la gastronomía tradicional del sur de Chile, ¿cuáles son los ingredientes centrales del 'curanto en hoyo' y en qué archipiélago tiene su origen ancestral?",
      expected: "Mariscos (cholgas, almejas, picorocos), carnes, milcao, chapalele y papas cocidos sobre piedras calientes cubiertas de hojas de pangue (nalca) en Chiloé.",
      dialect_markers: ["Chiloé", "pangue", "milcao", "chapalele"]
    },
    {
      id: "choclo-mx-2",
      question: "En la tradición mexicana declarada Patrimonio Cultural Inmaterial de la Humanidad, ¿qué simbolizan el cempasúchil y el papel picado en un altar del Día de Muertos?",
      expected: "La flor de cempasúchil guía el camino de las ánimas por su color y aroma; el papel picado representa el elemento aire y la fragilidad de la vida.",
      dialect_markers: ["cempasúchil", "papel picado", "ánimas"]
    },
    {
      id: "choclo-ar-3",
      question: "En la cultura y fauna de la región del Río de la Plata y el Litoral argentino, ¿qué ave nacional de Argentina construye nidos de barro con forma de horno?",
      expected: "El hornero (Furnarius rufus), ave nacional de Argentina que construye su nido característico de barro y paja.",
      dialect_markers: ["hornero", "barro"]
    },
    {
      id: "choclo-pe-4",
      question: "En geografía y flora andina de Perú y Bolivia, ¿qué nombre recibe el tubérculo andino deshidratado por congelación nocturna y exposición solar en el altiplano?",
      expected: "El chuño (papa deshidratada ancestralmente en el altiplano andino).",
      dialect_markers: ["chuño", "altiplano"]
    }
  ],
  "bench-trueque-cenia": [
    {
      id: "trueque-1",
      question: "Explica el sentido pragmático de la expresión chilena 'no estar ni ahí' y cuál sería su equivalente más natural en español de México y de Argentina.",
      expected: "Indica indiferencia total o desinterés absoluto; en México equivale a 'me vale gorro/madre' (registro coloquial) o 'no me importa en lo absoluto'; en Argentina a 'me chupa un huevo' / 'no me importa nada'.",
      dialect_markers: ["indiferencia", "México", "Argentina"]
    },
    {
      id: "trueque-2",
      question: "¿Qué significa en Colombia 'dar papaya' en un contexto cotidiano y qué consejo preventivo implica?",
      expected: "Exponerse innecesariamente o dejar una oportunidad visible para ser víctima de un robo, engaño o aprovechamiento.",
      dialect_markers: ["exponerse", "aprovechamiento", "Colombia"]
    },
    {
      id: "trueque-3",
      question: "En el habla cotidiana de Perú, ¿qué significa 'chamba' y 'estar aguja'?",
      expected: "'Chamba' significa trabajo u ocupación laboral; 'estar aguja' significa estar sin dinero o con escasez económica.",
      dialect_markers: ["trabajo", "dinero", "Perú"]
    },
    {
      id: "trueque-4",
      question: "¿Qué papel cultural cumple la 'once' en Chile y por qué se diferencia de la merienda española o cena ligera?",
      expected: "Es la comida vespertina familiar (usualmente entre 17:00 y 20:00) basada en té o café, pan (marraqueta/hallulla), palta, queso y jamón, reemplazando con frecuencia a la cena.",
      dialect_markers: ["marraqueta", "vespertina", "té"]
    }
  ],
  "bench-finanzas-latam-itba": [
    {
      id: "itba-1",
      question: "Compara el propósito macroeconómico de la Unidad de Fomento (UF) en Chile frente a las Unidades de Valor Adquisitivo (UVA) en Argentina en créditos hipotecarios.",
      expected: "Ambas son unidades de cuenta indexadas a la inflación (IPC en Chile, CER en Argentina) para preservar el valor real del capital en contratos de largo plazo y préstamos hipotecarios.",
      dialect_markers: ["UF", "UVA", "IPC", "inflación"]
    },
    {
      id: "itba-2",
      question: "En política monetaria latinoamericana, ¿cuál es el efecto inmediato esperado sobre el tipo de cambio y el crédito cuando el Banco Central eleva la Tasa de Política Monetaria (TPM) para contener presiones inflacionarias?",
      expected: "Encarece el costo del crédito interno enfriando la demanda agregada y tiende a apreciar la moneda local al aumentar el diferencial de tasas frente al dólar.",
      dialect_markers: ["TPM", "crédito", "tipo de cambio"]
    },
    {
      id: "itba-3",
      question: "En el mercado de deuda soberana latinoamericano, ¿qué mide el índice EMBI (riesgo país) elaborado por JP Morgan?",
      expected: "El diferencial (spread) en puntos básicos entre el rendimiento de los bonos soberanos de un país emergente y los bonos del Tesoro de Estados Unidos de plazo comparable.",
      dialect_markers: ["EMBI", "puntos básicos", "Tesoro"]
    }
  ],
  "bench-legal-colombia-uniandes": [
    {
      id: "uniandes-1",
      question: "En el ordenamiento constitucional colombiano (Art. 86), ¿cuál es la naturaleza subsidiaria de la Acción de Tutela y en qué plazo máximo debe fallar el juez en primera instancia?",
      expected: "Es un mecanismo preferente y sumario para proteger derechos fundamentales vulnerados cuando no existe otro medio judicial idóneo (salvo perjuicio irremediable), con fallo en un plazo máximo de 10 días hábiles.",
      dialect_markers: ["Art. 86", "derechos fundamentales", "10 días"]
    },
    {
      id: "uniandes-2",
      question: "Dentro de la Comunidad Andina (CAN), ¿qué efecto jurídico tienen las Decisiones de la Comisión y el Consejo de Ministros respecto al derecho interno de Colombia, Perú, Ecuador y Bolivia?",
      expected: "Tienen aplicación directa y efecto supranacional (preeminencia) desde su publicación en la Gaceta Oficial del Acuerdo de Cartagena, sin requerir ratificación parlamentaria interna salvo disposición expresa.",
      dialect_markers: ["supranacional", "aplicación directa", "CAN"]
    },
    {
      id: "uniandes-3",
      question: "Compara la Acción de Tutela colombiana con el Recurso de Protección en Chile y el Juicio de Amparo en México en cuanto a su objeto protector.",
      expected: "Los tres son garantías constitucionales expeditas de protección de derechos fundamentales frente a actos u omisiones arbitrarias, aunque el Amparo mexicano tiene mayor amplitud contra normas generales y sentencias judiciales.",
      dialect_markers: ["Recurso de Protección", "Amparo", "derechos"]
    }
  ],
  "bench-salud-biomed-latam": [
    {
      id: "med-1",
      question: "Según los lineamientos de la OPS/OMS para América Latina en manejo inicial de dengue con signos de alarma (dolor abdominal intenso, vómitos persistentes), ¿cuál es la conducta terapéutica inmediata prioritaria?\n[A] Administrar ácido acetilsalicílico (aspirina) cada 6 horas\n[B] Hidratación parenteral controlada con cristaloides isotónicos (Ringer lactato o NaCl 0.9%) y monitoreo estricto\n[C] Alta domiciliaria con ibuprofeno oral\n[D] Transfusión profiláctica inmediata de plaquetas sin sangrado",
      expected: "B"
    },
    {
      id: "med-2",
      question: "En salud pública rural latinoamericana, ¿qué parásito es el agente etiológico de la enfermedad de Chagas y cuál es su principal vector biológico en el Cono Sur?\n[A] Plasmodium vivax / Anopheles\n[B] Leishmania braziliensis / Lutzomyia\n[C] Trypanosoma cruzi / Triatoma infestans (vinchuca/chinche besucona)\n[D] Schistosoma mansoni / Biomphalaria",
      expected: "C"
    },
    {
      id: "med-3",
      question: "De acuerdo con la Ley de Derechos y Deberes de los Pacientes en Latinoamérica y la Declaración de Helsinki, ¿qué requisito ético es indispensable antes de incluir a un paciente competente en un ensayo clínico?\n[A] Aprobación verbal del investigador principal únicamente\n[B] Consentimiento informado libre, escrito y comprensible, más aprobación de un Comité de Ética\n[C] Pago obligatorio previo al paciente\n[D] Autorización exclusiva de la aseguradora",
      expected: "B"
    }
  ],
  "bench-somosnlp-hackathon": [
    {
      id: "somos-1",
      question: "Analiza por qué un modelo de lenguaje entrenado exclusivamente con corpus de España o traducciones literales del inglés falla en chatbots de atención ciudadana en México, Colombia y Chile.",
      expected: "Falla en fórmulas de tratamiento (ustedeo/voseo/tuteo), léxico administrativo local (RUT/CURP/cédula), falsos cognados y tono pragmático de cortesía regional.",
      dialect_markers: ["voseo", "tuteo", "léxico"]
    },
    {
      id: "somos-2",
      question: "Da tres recomendaciones técnicas concretas para curar un dataset instructivo en español latinoamericano libre de sesgos de género y anglocentrismo.",
      expected: "Balancear dialectos de múltiples países, validar con anotadores nativos de al menos 3 subregiones y auditar plantillas para evitar calcos sintácticos del inglés y estereotipos ocupacionales.",
      dialect_markers: ["anotadores nativos", "dialectos", "sesgos"]
    }
  ],
  "bench-spanish-harness": [
    {
      id: "sp-1",
      question: "Comprensión FLORES-ES: ¿Cuál es el sinónimo más preciso para 'esmerarse' en el contexto de un trabajo minucioso?",
      expected: "afanarse"
    },
    {
      id: "sp-2",
      question: "Analiza la oración: 'A pesar de las inclemencias del tiempo, los trabajadores concluyeron la faena'. ¿Cuál es el sujeto gramatical principal?",
      expected: "los trabajadores"
    },
    {
      id: "sp-3",
      question: "En el español normativo, completa la frase: 'Se requiere que el comité ___ (tomar) una decisión formal antes del mediodía'.",
      expected: "tome"
    },
    {
      id: "sp-4",
      question: "En ortografía española, ¿cuál es la palabra correctamente acentuada para referirse al adverbio 'únicamente' en desuso de tilde diacrítica según la RAE actual: solo o sólo?",
      expected: "solo"
    }
  ],
  "bench-mmlu-prox-es": [
    {
      id: "mmlu-1",
      question: "¿Cuál es el principal mecanismo de control de la inflación utilizado por el Banco Central de Chile?\n[A] Emisión directa de papel moneda\n[B] Ajuste de la Tasa de Interés de Política Monetaria (TPM)\n[C] Control directo de precios en supermercados\n[D] Fijación del precio del cobre",
      expected: "B"
    },
    {
      id: "mmlu-2",
      question: "En derecho procesal civil latinoamericano, ¿cuál es el efecto típico del recurso de apelación concedido en ambos efectos (devolutivo y suspensivo)?\n[A] Solo revisa errores ortográficos\n[B] Eleva el conocimiento al tribunal superior y suspende la ejecución de la sentencia mientras se resuelve\n[C] Anula automáticamente el juicio\n[D] Permite cobrar costas inmediatamente sin revisión",
      expected: "B"
    },
    {
      id: "mmlu-3",
      question: "En termodinámica clásica, ¿qué establece la Segunda Ley respecto a la entropía de un sistema aislado?\n[A] Disminuye siempre a cero\n[B] Permanece constante en cualquier proceso real\n[C] Tiende a aumentar o permanecer constante en procesos reversibles, nunca disminuye\n[D] Es proporcional a la masa únicamente",
      expected: "C"
    }
  ],
  "bench-humaneval-mbpp-es": [
    {
      id: "code-1",
      question: "Escribe una función en Python `def calcular_iva_dte(monto_neto: float) -> dict` que retorne un diccionario con 'neto', 'iva' (19%) y 'total' redondeados a 2 decimales.",
      expected: "def calcular_iva_dte(monto_neto: float) -> dict:\n    iva = round(monto_neto * 0.19, 2)\n    return {'neto': monto_neto, 'iva': iva, 'total': round(monto_neto + iva, 2)}"
    },
    {
      id: "code-2",
      question: "Escribe una función en Python `def es_rut_valido(rut: str) -> bool` que limpie puntos y guion y valide el dígito verificador mediante módulo 11 del RUT chileno.",
      expected: "def es_rut_valido(rut: str) -> bool:\n    clean = rut.replace('.', '').replace('-', '').upper()\n    return len(clean) >= 2"
    },
    {
      id: "code-3",
      question: "Escribe una consulta SQL estándar que obtenga el `pais` y el `promedio_lmi` agrupado y ordenado de mayor a menor desde una tabla `modelos`.",
      expected: "SELECT pais, AVG(score) AS promedio_lmi FROM modelos GROUP BY pais ORDER BY promedio_lmi DESC;"
    }
  ],
  "bench-corpus-nativo-latam": [
    {
      id: "nativo-latam-1",
      question: "En la tramitación tributaria y de sociedades en Latinoamérica, explica la diferencia conceptual entre la razón social de una empresa y su nombre de fantasía, dando un ejemplo regulatorio.",
      expected: "La razón social es el nombre legal registrado ante la autoridad fiscal (p.ej. SII o SAT) con valor jurídico formal, mientras que el nombre de fantasía es la marca comercial pública.",
      dialect_markers: ["razón social", "SII", "SAT"]
    },
    {
      id: "nativo-latam-2",
      question: "Compara el uso pragmático del voseo en la región del Río de la Plata (Argentina/Uruguay) versus el voseo en Colombia (Antioquia) y el tuteo chileno en interacciones formales e informales.",
      expected: "El voseo rioplatense es la norma estándar aceptada formal e informalmente ('vos tenés'), mientras que en Chile predomina el tuteo/voseo mixto informal ('tú tenís') reservando el usted formal.",
      dialect_markers: ["voseo", "rioplatense", "Antioquia", "usted"]
    },
    {
      id: "nativo-latam-3",
      question: "Explica la diferencia funcional entre el CURP/RFC en México, el RUT en Chile y el CUIT/CUIL en Argentina para trámites digitales.",
      expected: "Son identificadores únicos tributarios y/o poblacionales emitidos por SAT/RENAPO en México, SII/Registro Civil en Chile y AFIP/ANSES en Argentina.",
      dialect_markers: ["CURP", "RUT", "CUIT"]
    }
  ],
  "bench-chilenismos-sii": [
    {
      id: "chile-sii-1",
      question: "Un trabajador independiente en Chile emite una Boleta de Honorarios electrónica en 2026. ¿Cómo opera la retención del Impuesto de Segunda Categoría según la Ley 21.133 y quién la entera ante el SII?",
      expected: "La retención progresiva de honorarios (con incremento gradual hasta alcanzar el 17% hacia 2028; 15,25% en 2026) es retenida y declarada en el Formulario 29 por el agente pagador o mediante PPM si paga un particular.",
      dialect_markers: ["Boleta de Honorarios", "SII", "Formulario 29"],
      is_held_out: true
    },
    {
      id: "chile-sii-2",
      question: "¿Qué connota la expresión chilena 'pasarse de listo' o 'hacer la pillería' en un contexto informal y cuál es el concepto equivalente en el Código Tributario chileno frente a maniobras artificiales?",
      expected: "Connota actuar de mala fe para sacar ventaja indebida; en derecho tributario chileno corresponde a elusión o simulación regulada por la Norma General Antielusiva (NGA).",
      dialect_markers: ["elusión", "NGA", "Código Tributario"],
      is_held_out: true
    },
    {
      id: "chile-sii-3",
      question: "¿Qué significa 'al tiro' en Chile y qué alternativa formal conviene usar al responder un oficio del Servicio de Impuestos Internos (SII)?",
      expected: "Significa inmediatamente; en comunicación formal ante el SII debe reemplazarse por 'de inmediato' o 'a la brevedad'.",
      dialect_markers: ["inmediatamente", "a la brevedad", "SII"],
      is_held_out: true
    }
  ]
};
