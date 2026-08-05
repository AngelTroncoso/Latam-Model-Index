import React from 'react';
import { 
  BookOpen, 
  CheckCircle2, 
  ShieldCheck, 
  Award, 
  Globe2, 
  Code, 
  Layers, 
  Cpu, 
  Sparkles 
} from 'lucide-react';

export const MethodologyDoc: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* Paper Header */}
      <div className="bg-white border-2 border-[#1A1A1A] p-8 editorial-shadow space-y-4 text-[#1A1A1A]">
        <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-60 flex items-center gap-1.5 mb-2">
          <BookOpen className="w-3.5 h-3.5 text-[#1A1A1A]" />
          Documento Metodológico & Especificación Abierta LMI v1.0
        </span>

        <h1 className="text-3xl sm:text-4xl font-serif italic font-bold text-[#1A1A1A] tracking-tight leading-tight">
          Latam Model Index (LMI): Metodología de Evaluación, Certificación y Transparencia para Modelos de Lenguaje
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700 border-t border-[#1A1A1A] pt-4 font-mono">
          <div>Versión: <span className="text-[#1A1A1A] font-bold">LMI Spec v1.0.4</span></div>
          <div>•</div>
          <div>Autores: <span className="text-[#1A1A1A] font-bold">Comité Académico LMI & SomosNLP</span></div>
          <div>•</div>
          <div>Licencia: <span className="text-[#1A1A1A] font-bold">CC-BY 4.0 International</span></div>
        </div>
      </div>

      {/* 1. Misión & Propósito */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-8 space-y-4 text-xs leading-relaxed text-[#1A1A1A] editorial-shadow">
        <h2 className="text-xl font-serif italic font-bold text-[#1A1A1A] flex items-center space-x-2 border-b border-[#1A1A1A] pb-2">
          <Globe2 className="w-5 h-5 text-[#1A1A1A]" />
          <span>1. Misión e Infraestructura de Confianza</span>
        </h2>

        <p>
          El proyecto <strong className="text-[#1A1A1A]">Latam Model Index (LMI)</strong> nace para resolver la falta de estándares independientes de evaluación de inteligencia artificial orientados a la realidad lingüística, regulatoria y técnica de Chile y Latinoamérica.
        </p>

        <p>
          Los benchmarks globales tradicionales en idioma inglés (MMLU, GSM8K, HumanEval) omiten aspectos críticos de las variantes dialectales del español latinoamericano, pragmática local, normativas tributarias regionales (como la facturación DTE del SII en Chile o SUNAT en Perú) y especificidades culturales.
        </p>
      </div>

      {/* 2. La Fórmula Compuesta LMI */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-8 space-y-4 text-xs leading-relaxed text-[#1A1A1A] editorial-shadow">
        <h2 className="text-xl font-serif italic font-bold text-[#1A1A1A] flex items-center space-x-2 border-b border-[#1A1A1A] pb-2">
          <Award className="w-5 h-5 text-[#1A1A1A]" />
          <span>2. Definición Matemática del Índice Compuesto LMI</span>
        </h2>

        <p>
          El puntaje global LMI se calcula mediante una combinación lineal ponderada de 8 dimensiones normalizadas:
        </p>

        <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] font-mono text-[#1A1A1A] text-center text-sm font-bold my-2">
          LMI = Σ ( w<sub>i</sub> × Normalizar(Dim<sub>i</sub>) )
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-1">
            <span className="font-bold text-[#1A1A1A] text-xs uppercase font-mono block">1. Español Latinoamericano (w_1)</span>
            <p className="text-[11px] text-gray-700">Evalúa modismos, dialectos (chilenismos, rioplatense, etc.) y adecuación de registro.</p>
          </div>
          <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-1">
            <span className="font-bold text-[#1A1A1A] text-xs uppercase font-mono block">2. Calidad de Respuesta (w_2)</span>
            <p className="text-[11px] text-gray-700">Razonamiento lógico, MMLU y capacidades de instrucción general.</p>
          </div>
          <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-1">
            <span className="font-bold text-[#1A1A1A] text-xs uppercase font-mono block">3. Robustez & Consistencia (w_3)</span>
            <p className="text-[11px] text-gray-700">Estabilidad de resultados ante pequeñas variaciones de prompt y temperatura.</p>
          </div>
          <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-1">
            <span className="font-bold text-[#1A1A1A] text-xs uppercase font-mono block">4. Reproducibilidad & Open Weights (w_4)</span>
            <p className="text-[11px] text-gray-700">Auditoría con checksum SHA256, seeds públicas y disponibilidad de pesos.</p>
          </div>
          <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-1">
            <span className="font-bold text-[#1A1A1A] text-xs uppercase font-mono block">5. Seguridad & Alineación (w_5)</span>
            <p className="text-[11px] text-gray-700">Pruebas de red-teaming, resistencia a jailbreaks y mitigación de sesgos.</p>
          </div>
          <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-1">
            <span className="font-bold text-[#1A1A1A] text-xs uppercase font-mono block">6. Velocidad de Inferencia (w_6)</span>
            <p className="text-[11px] text-gray-700">Throughput medido en tokens por segundo (TPS).</p>
          </div>
          <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-1">
            <span className="font-bold text-[#1A1A1A] text-xs uppercase font-mono block">7. Consumo de VRAM (w_7)</span>
            <p className="text-[11px] text-gray-700">Eficiencia de memoria requerida para despliegue en GPU local.</p>
          </div>
          <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-1">
            <span className="font-bold text-[#1A1A1A] text-xs uppercase font-mono block">8. Costo por 1M Tokens (w_8)</span>
            <p className="text-[11px] text-gray-700">Costo financiero estimado de inferencia en producción.</p>
          </div>
        </div>
      </div>

      {/* 3. Protocolo Anti-Fraude & Reproducibilidad */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-8 space-y-4 text-xs leading-relaxed text-[#1A1A1A] editorial-shadow">
        <h2 className="text-xl font-serif italic font-bold text-[#1A1A1A] flex items-center space-x-2 border-b border-[#1A1A1A] pb-2">
          <ShieldCheck className="w-5 h-5 text-[#1A1A1A]" />
          <span>3. Protocolo de Anti-Gaming y Trazabilidad</span>
        </h2>

        <p>
          Para evitar la manipulación de rankings en la Arena y en el Evaluation Hub, la infraestructura implementa:
        </p>

        <ul className="list-disc pl-5 space-y-2 text-gray-800">
          <li><strong>Checkpoints Criptográficos SHA256:</strong> Cada modelo registrado debe proveer la firma hash de sus pesos para asegurar que el artefacto evaluado es idéntico al publicado.</li>
          <li><strong>Seeds Deterministas Fijas:</strong> Las corridas de evaluación almacenan la seed exacta y el hardware de ejecución para permitir la reproducción de auditoría por terceros.</li>
          <li><strong>Validación Anti-Fraude en Arena:</strong> Control de tasa de votos por sesión, detección de patrones anómalos de votación ciega y validación de firma de votante.</li>
        </ul>
      </div>

    </div>
  );
};
