import React, { useState } from 'react';
import { Member } from '../types';
import { Download, Printer, X, CheckCircle2 } from 'lucide-react';
import { generateFichaPdf } from '../utils/generateFichaPdf';

interface OfficialMemberFichaModalProps {
  member: Member;
  onClose: () => void;
}

export const OfficialMemberFichaModal: React.FC<OfficialMemberFichaModalProps> = ({
  member,
  onClose,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      await generateFichaPdf(member);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Error al generar la Ficha en PDF. Puede utilizar la opción de Imprimir.');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#121214] border border-white/10 rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[95vh]">
        {/* Barra superior de herramientas y acciones */}
        <div className="p-4 sm:px-6 bg-[#161618] border-b border-white/10 flex items-center justify-between gap-3 shrink-0 no-print">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DA4814]" />
            <span className="text-[14px] font-bold text-white tracking-tight">
              Ficha Oficial de Miembro — AD Madureira España
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {success && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>PDF Descargado</span>
              </span>
            )}

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="h-9 px-3.5 rounded-xl bg-[#DA4814] hover:bg-[#e6521e] text-white text-[12px] font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading ? 'Generando...' : 'Descargar PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="h-9 px-3.5 rounded-xl bg-white hover:bg-neutral-200 text-black text-[12px] font-semibold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <Printer className="w-3.5 h-3.5 text-black" />
              <span className="hidden sm:inline">Imprimir</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-[#202024] hover:bg-[#2c2c30] text-neutral-400 hover:text-white flex items-center justify-center transition-colors"
              title="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Contenedor del documento oficial A4 (Estilo Ficha Word entregada) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#0a0a0c]">
          <div
            id="printable-official-ficha"
            className="w-full max-w-[780px] mx-auto bg-white text-neutral-900 rounded-sm shadow-2xl p-8 sm:p-12 space-y-6 text-[13px] font-sans border border-neutral-300"
            style={{ minHeight: '1080px' }}
          >
            {/* ======================================================== */}
            {/* CABECERA INSTITUCIONAL OFICIAL (header.html)              */}
            {/* ======================================================== */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="text-[20px] sm:text-[23px] font-black tracking-tight text-neutral-950 uppercase leading-tight font-serif">
                    IGLESIA ASAMBLEA DE DIOS
                    <br />
                    MINISTERIO MADUREIRA
                  </h1>
                  <p className="text-[11px] sm:text-[12px] font-bold text-neutral-600">
                    CONVENCIÓN NACIONAL DE LAS ASAMBLEAS DE DIOS (CONAMAD ESPAÑA)
                  </p>
                  <p className="text-[11px] font-mono font-bold text-[#DA4814]">
                    NIF: R2802896G • REGISTRO ENTIDADES RELIGIOSAS Nº 015482
                  </p>
                </div>

                <div className="shrink-0 w-20 sm:w-24">
                  <img
                    src="/assets/aistudio/image003_7f3b24a6.png"
                    alt="Logo ADMM Madrid"
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>

              {/* Línea divisoria corporativa oficial #DA4814 */}
              <div className="border-b-[3.5px] border-[#DA4814] w-full" />
            </div>

            {/* ======================================================== */}
            {/* TÍTULO Y CONTROL DE MATRÍCULA CANÓNICA                   */}
            {/* ======================================================== */}
            <div className="text-center space-y-1 pt-1">
              <h2 className="text-[22px] sm:text-[24px] font-black text-neutral-950 uppercase tracking-wide">
                FICHA DE MIEMBRO
              </h2>
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                EXPEDIENTE OFICIAL DE REGISTRO Y MEMBRESÍA CANÓNICA
              </p>
            </div>

            <div className="bg-neutral-50 border border-neutral-300 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-[12px]">
              <div>
                <span className="font-bold text-neutral-600">Nº MATRÍCULA: </span>
                <span className="font-mono font-black text-[#DA4814] text-[15px]">
                  {member.memberNumber || `MAD-${member.id.toString().padStart(4, '0')}`}
                </span>
              </div>
              <div>
                <span className="font-bold text-neutral-600">ESTADO: </span>
                <span className="font-bold text-emerald-700 uppercase">
                  {member.status === 'active' ? 'ACTIVO EN PLENA COMUNIÓN' : 'EN HOMOLOGACIÓN'}
                </span>
              </div>
              <div>
                <span className="font-bold text-neutral-600">FECHA EMISIÓN: </span>
                <span className="font-semibold text-neutral-900">{todayStr}</span>
              </div>
            </div>

            {/* ======================================================== */}
            {/* I. DATOS PERSONALES & IDENTIFICACIÓN                     */}
            {/* ======================================================== */}
            <div className="space-y-2">
              <div className="bg-[#DA4814] text-white font-bold text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-t">
                I. DATOS PERSONALES &amp; IDENTIFICACIÓN CIVIL (NIF)
              </div>
              <div className="border border-neutral-300 divide-y divide-neutral-200 rounded-b text-[12px]">
                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                  <div className="sm:col-span-8 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Apellidos y Nombre:</span>
                    <span className="font-bold text-neutral-900 text-[13px]">
                      {member.lastName}, {member.firstName}
                    </span>
                  </div>
                  <div className="sm:col-span-4 p-2.5 bg-neutral-50/50">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">DNI / NIE / NIF:</span>
                    <span className="font-mono font-bold text-neutral-900">
                      {member.idDocument || 'R2802896G'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                  <div className="sm:col-span-6 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Fecha de Nacimiento:</span>
                    <span className="font-medium text-neutral-900">{member.birthDate || 'No registrada'}</span>
                  </div>
                  <div className="sm:col-span-6 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Nacionalidad:</span>
                    <span className="font-medium text-neutral-900">{member.nationality || 'Española'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                  <div className="sm:col-span-6 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Teléfono / WhatsApp:</span>
                    <span className="font-medium text-neutral-900">{member.phone || 'No registrado'}</span>
                  </div>
                  <div className="sm:col-span-6 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Correo Electrónico:</span>
                    <span className="font-medium text-neutral-900">{member.email || 'Sin correo electrónico'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                  <div className="sm:col-span-8 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Domicilio Habitual:</span>
                    <span className="font-medium text-neutral-900">{member.address || 'c/ Haya, 2'}</span>
                  </div>
                  <div className="sm:col-span-4 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Ciudad / C.P.:</span>
                    <span className="font-medium text-neutral-900">
                      {member.city || 'Madrid'} {member.postalCode ? `(C.P. ${member.postalCode})` : '(28044)'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ======================================================== */}
            {/* II. DATOS ECLESIÁSTICOS & MEMBRESÍA                      */}
            {/* ======================================================== */}
            <div className="space-y-2">
              <div className="bg-[#DA4814] text-white font-bold text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-t">
                II. DATOS ECLESIÁSTICOS &amp; CONDICIÓN DE MEMBRESÍA
              </div>
              <div className="border border-neutral-300 divide-y divide-neutral-200 rounded-b text-[12px]">
                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                  <div className="sm:col-span-7 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Congregación / Filial:</span>
                    <span className="font-bold text-neutral-900">
                      {member.congregationName || 'Iglesia ADMM - Madrid (Sede Central)'}
                    </span>
                  </div>
                  <div className="sm:col-span-5 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Fecha de Admisión:</span>
                    <span className="font-medium text-neutral-900">{member.admissionDate || 'Activo en acta'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                  <div className="sm:col-span-12 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Cargo Ministerial:</span>
                    <span className="font-bold text-neutral-900 uppercase">
                      {member.ministerialFunction || 'MIEMBRO EN PLENA COMUNIÓN'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                  <div className="sm:col-span-6 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Bautismo en Aguas:</span>
                    <span className="font-medium text-neutral-900">
                      {member.baptismDate ? `Confirmado (${member.baptismDate})` : 'Confirmado en comunión'}
                    </span>
                  </div>
                  <div className="sm:col-span-6 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Condición de Ingreso:</span>
                    <span className="font-medium text-neutral-900">BAUTISMO EN AGUA / TRASLADO CANÓNICO</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
                  <div className="sm:col-span-6 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Pastor Responsable:</span>
                    <span className="font-medium text-neutral-900">
                      {member.pastorResponsible || 'Pastor de Sede Central ADMM'}
                    </span>
                  </div>
                  <div className="sm:col-span-6 p-2.5">
                    <span className="font-bold text-neutral-600 block text-[10px] uppercase">Secretaría General:</span>
                    <span className="font-medium text-neutral-900">
                      {member.secretaryResponsible || 'Secretaría Eclesiástica CONAMAD'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ======================================================== */}
            {/* III. CLÁUSULA DE PROTECCIÓN DE DATOS (RGPD)              */}
            {/* ======================================================== */}
            <div className="space-y-2">
              <div className="bg-[#DA4814] text-white font-bold text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-t">
                III. DILIGENCIA DE CONFORMIDAD Y PROTECCIÓN DE DATOS (RGPD)
              </div>
              <div className="border border-neutral-300 p-3 rounded-b text-[10.5px] text-neutral-600 leading-relaxed text-justify bg-neutral-50/40">
                De conformidad con el Reglamento (UE) 2016/679 de Protección de Datos (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), se informa que los datos personales recogidos en esta Ficha de Miembro están incorporados al registro canónico de la <strong>IGLESIA ASAMBLEA DE DIOS MINISTERIO MADUREIRA</strong> (NIF R2802896G). La finalidad del tratamiento es exclusivamente el control pastoral, eclesiástico, de comunión y secretaría interna de la iglesia. Los datos no se cederán a terceros ajenos a la organización sin consentimiento previo, salvo obligación legal o fines canónicos de la Convención CONAMAD España.
              </div>
            </div>

            {/* ======================================================== */}
            {/* IV. FIRMAS OFICIALES (Activos entregados)                */}
            {/* ======================================================== */}
            <div className="space-y-2 pt-2">
              <div className="bg-[#DA4814] text-white font-bold text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-t">
                IV. FIRMAS Y SELLOS CANÓNICOS
              </div>
              <div className="border border-neutral-300 p-4 rounded-b grid grid-cols-2 gap-8 text-center">
                {/* Columna Izquierda: Firma del Miembro (image002_db2baa39.png) */}
                <div className="flex flex-col items-center justify-between min-h-[140px] border border-dashed border-neutral-300 rounded p-3 bg-neutral-50/50">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    FIRMA DEL MIEMBRO / INTERESADO
                  </span>
                  <div className="h-16 flex items-center justify-center my-1">
                    <img
                      src="/assets/aistudio/image002_db2baa39.png"
                      alt="Firma del Miembro"
                      className="max-h-14 max-w-[140px] object-contain"
                    />
                  </div>
                  <div className="w-full border-t border-neutral-400 pt-1.5">
                    <div className="text-[12px] font-bold text-neutral-900 uppercase">
                      {member.firstName} {member.lastName}
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      NIF/DNI: {member.idDocument || 'Titular'}
                    </div>
                  </div>
                </div>

                {/* Columna Derecha: Firma Pastoral (image001_99731e4c.png) */}
                <div className="flex flex-col items-center justify-between min-h-[140px] border border-dashed border-neutral-300 rounded p-3 bg-neutral-50/50">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    PASTOR PRESIDENTE / SECRETARÍA GENERAL
                  </span>
                  <div className="h-16 flex items-center justify-center my-1">
                    <img
                      src="/assets/aistudio/image001_99731e4c.png"
                      alt="Firma Pastoral Oficial"
                      className="max-h-16 max-w-[120px] object-contain"
                    />
                  </div>
                  <div className="w-full border-t border-neutral-400 pt-1.5">
                    <div className="text-[12px] font-bold text-neutral-900 uppercase">
                      IGLESIA ADMM - MADRID
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      CONAMAD ESPAÑA • NIF: R2802896G
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ======================================================== */}
            {/* PIE DE PÁGINA INSTITUCIONAL (header.html / footer)       */}
            {/* ======================================================== */}
            <div className="pt-4 space-y-3">
              <div className="border-b-[3.5px] border-[#DA4814] w-full" />
              <div className="text-center font-bold text-[12px] text-neutral-800">
                Iglesia ADMM - Madrid c/ Haya, 2 - 28044 MADRID
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
