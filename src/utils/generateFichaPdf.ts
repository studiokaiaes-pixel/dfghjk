import { jsPDF } from 'jspdf';
import { Member } from '../types';

/**
 * Genera el documento PDF oficial canónico "FICHA DE MIEMBRO"
 * basado exactamente en la plantilla y activos proporcionados:
 * - Cabecera con logotipo oficial ADMM Madrid (/assets/aistudio/image003_7f3b24a6.png)
 * - Líneas divisorias en color corporativo oficial #DA4814 (solid 2.25pt)
 * - Estructura completa de Datos Personales, Eclesiásticos y Cláusula RGPD
 * - Firmas oficiales: Miembro (/assets/aistudio/image002_db2baa39.png) y Secretaría/Pastoral (/assets/aistudio/image001_99731e4c.png)
 * - Pie de página institucional: "Iglesia ADMM - Madrid c/ Haya, 2 - 28044 MADRID"
 */
export async function generateFichaPdf(member: Member): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4', // 210 x 297 mm
  });

  const loadImg = (src: string): Promise<HTMLImageElement | null> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        console.warn('Aviso: Imagen no cargada en PDF:', src);
        resolve(null);
      };
      img.src = src;
    });
  };

  try {
    const [logoImg, sigMemberImg, sigPastorImg] = await Promise.all([
      loadImg('/assets/aistudio/image003_7f3b24a6.png'),
      loadImg('/assets/aistudio/image002_db2baa39.png'),
      loadImg('/assets/aistudio/image001_99731e4c.png'),
    ]);

    // Canvas A4 de alta resolución (1240 x 1754 px ~ 150 DPI)
    const canvas = document.createElement('canvas');
    canvas.width = 1240;
    canvas.height = 1754;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context no disponible');

    // Fondo blanco puro
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 1240, 1754);

    // ========================================================
    // 1. CABECERA INSTITUCIONAL (header.html)
    // ========================================================
    const marginX = 80;
    let y = 70;

    // Logo ADMM Madrid en la esquina derecha superior
    if (logoImg) {
      ctx.drawImage(logoImg, 1030, 45, 120, 150);
    }

    // Texto de Cabecera
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 26px "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('IGLESIA ASAMBLEA DE DIOS', marginX, y);
    y += 32;
    ctx.fillText('MINISTERIO MADUREIRA', marginX, y);
    y += 26;

    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillStyle = '#4B5563';
    ctx.fillText('CONVENCIÓN NACIONAL DE LAS ASAMBLEAS DE DIOS (CONAMAD ESPAÑA)', marginX, y);
    y += 22;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillStyle = '#DA4814';
    ctx.fillText('NIF: R2802896G  •  INSCRIPCIÓN REGISTRO ENTIDADES RELIGIOSAS Nº 015482', marginX, y);
    y += 40;

    // Línea divisoria corporativa #DA4814 (solid 2.25pt ~ 4px)
    ctx.strokeStyle = '#DA4814';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(marginX, y);
    ctx.lineTo(1160, y);
    ctx.stroke();
    y += 45;

    // ========================================================
    // 2. TÍTULO DEL DOCUMENTO
    // ========================================================
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 28px "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FICHA DE MIEMBRO', 620, y);
    y += 24;

    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillStyle = '#6B7280';
    ctx.fillText('EXPEDIENTE OFICIAL DE REGISTRO Y MEMBRESÍA CANÓNICA', 620, y);
    y += 35;

    // Recuadro de Matrícula y Control Superior
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 1.5;
    ctx.fillStyle = '#F9FAFB';
    ctx.fillRect(marginX, y, 1080, 52);
    ctx.strokeRect(marginX, y, 1080, 52);

    ctx.textAlign = 'left';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillStyle = '#374151';
    ctx.fillText('Nº MATRÍCULA:', marginX + 20, y + 32);

    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#DA4814';
    ctx.fillText(member.memberNumber || `MAD-${member.id.toString().padStart(4, '0')}`, marginX + 155, y + 32);

    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillStyle = '#374151';
    ctx.fillText('ESTADO:', marginX + 420, y + 32);
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillStyle = member.status === 'active' ? '#059669' : '#D97706';
    ctx.fillText(member.status === 'active' ? 'ACTIVO EN PLENA COMUNIÓN' : 'EN HOMOLOGACIÓN', marginX + 500, y + 32);

    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillStyle = '#374151';
    ctx.fillText('FECHA DE EMISIÓN:', marginX + 780, y + 32);
    ctx.font = '14px Arial, sans-serif';
    ctx.fillStyle = '#111827';
    const todayStr = new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
    ctx.fillText(todayStr, marginX + 940, y + 32);
    y += 75;

    // Helper para dibujar tablas de campos
    const drawSectionHeader = (title: string, currentY: number): number => {
      ctx.fillStyle = '#DA4814';
      ctx.fillRect(marginX, currentY, 1080, 28);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 13px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, marginX + 15, currentY + 19);
      return currentY + 36;
    };

    const drawFieldRow = (
      label1: string, val1: string, w1: number,
      label2: string, val2: string, w2: number,
      currentY: number
    ): number => {
      const rowH = 46;
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1;

      // Columna 1
      ctx.fillStyle = '#F9FAFB';
      ctx.fillRect(marginX, currentY, w1 * 0.35, rowH);
      ctx.strokeRect(marginX, currentY, w1, rowH);
      ctx.fillStyle = '#374151';
      ctx.font = 'bold 12px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label1, marginX + 12, currentY + 28);

      ctx.fillStyle = '#111827';
      ctx.font = '13px Arial, sans-serif';
      ctx.fillText((val1 || '—').toUpperCase(), marginX + w1 * 0.35 + 12, currentY + 28, w1 * 0.62);

      // Columna 2
      const x2 = marginX + w1;
      ctx.fillStyle = '#F9FAFB';
      ctx.fillRect(x2, currentY, w2 * 0.35, rowH);
      ctx.strokeRect(x2, currentY, w2, rowH);
      ctx.fillStyle = '#374151';
      ctx.font = 'bold 12px Arial, sans-serif';
      ctx.fillText(label2, x2 + 12, currentY + 28);

      ctx.fillStyle = '#111827';
      ctx.font = '13px Arial, sans-serif';
      ctx.fillText((val2 || '—').toUpperCase(), x2 + w2 * 0.35 + 12, currentY + 28, w2 * 0.62);

      return currentY + rowH;
    };

    // ========================================================
    // 3. I. DATOS PERSONALES / IDENTIFICACIÓN CIVIL
    // ========================================================
    y = drawSectionHeader('I. DATOS PERSONALES & IDENTIFICACIÓN CIVIL (NIF)', y);
    y = drawFieldRow(
      'APELLIDOS Y NOMBRE', `${member.lastName}, ${member.firstName}`, 620,
      'DNI / NIE / NIF', member.idDocument || 'R2802896G', 460,
      y
    );
    y = drawFieldRow(
      'FECHA DE NACIMIENTO', member.birthDate || 'No registrada', 540,
      'NACIONALIDAD', member.nationality || 'Española', 540,
      y
    );
    y = drawFieldRow(
      'TELÉFONO / MÓVIL', member.phone || 'No registrado', 540,
      'CORREO ELECTRÓNICO', member.email || 'Sin correo', 540,
      y
    );
    y = drawFieldRow(
      'DOMICILIO HABITUAL', member.address || 'c/ Haya, 2', 680,
      'CIUDAD / C.P.', `${member.city || 'Madrid'} ${member.postalCode ? `(${member.postalCode})` : ''}`, 400,
      y
    );
    y += 28;

    // ========================================================
    // 4. II. DATOS ECLESIÁSTICOS Y MINISTERIALES
    // ========================================================
    y = drawSectionHeader('II. DATOS ECLESIÁSTICOS Y CONDICIÓN DE MEMBRESÍA', y);
    y = drawFieldRow(
      'CONGREGACIÓN / FILIAL', member.congregationName || 'Iglesia ADMM - Madrid', 600,
      'FECHA DE ADMISIÓN', member.admissionDate || 'Activo en acta', 480,
      y
    );
    y = drawFieldRow(
      'CARGO MINISTERIAL', member.ministerialFunction || 'MIEMBRO EN PLENA COMUNIÓN', 600,
      'DEPARTAMENTO', member.departmentName || 'Cuerpo General de Miembros', 480,
      y
    );
    y = drawFieldRow(
      'BAUTISMO EN AGUAS', member.baptismDate ? `SÍ (${member.baptismDate})` : 'CONFIRMADO EN COMUNIÓN', 540,
      'CONDICIÓN DE INGRESO', 'BAUTISMO EN AGUAS / TRANSFERENCIA', 540,
      y
    );
    y = drawFieldRow(
      'PASTOR RESPONSABLE', member.pastorResponsible || 'Pastor de Sede ADMM', 540,
      'SECRETARÍA GENERAL', member.secretaryResponsible || 'Secretaría Eclesiástica', 540,
      y
    );
    y += 28;

    // ========================================================
    // 5. III. CLÁUSULA DE PROTECCIÓN DE DATOS (RGPD - LOPDGDD)
    // ========================================================
    y = drawSectionHeader('III. DILIGENCIA DE CONFORMIDAD Y PROTECCIÓN DE DATOS', y);
    ctx.strokeStyle = '#E5E7EB';
    ctx.strokeRect(marginX, y, 1080, 92);
    ctx.fillStyle = '#4B5563';
    ctx.font = '11px Arial, sans-serif';
    ctx.textAlign = 'left';

    const clauseText =
      'De conformidad con el Reglamento (UE) 2016/679 de Protección de Datos (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), ' +
      'se informa que los datos personales recogidos en esta Ficha de Miembro están incorporados al registro de miembros de la ' +
      'IGLESIA ASAMBLEA DE DIOS MINISTERIO MADUREIRA (NIF R2802896G). La finalidad del tratamiento es exclusivamente el control ' +
      'eclesiástico, pastoral, de comunión y secretaría interna de la iglesia. Los datos no se cederán a terceros ajenos a la ' +
      'organización sin consentimiento previo, salvo obligación legal o fines canónicos de la Convención CONAMAD España.';

    // Helper de corte de texto en múltiples líneas
    const printWrapped = (text: string, startX: number, startY: number, maxW: number, lineH: number) => {
      const words = text.split(' ');
      let line = '';
      let curY = startY;
      for (const word of words) {
        const testLine = line + word + ' ';
        if (ctx.measureText(testLine).width > maxW && line !== '') {
          ctx.fillText(line, startX, curY);
          line = word + ' ';
          curY += lineH;
        } else {
          line = testLine;
        }
      }
      if (line !== '') {
        ctx.fillText(line, startX, curY);
      }
    };

    printWrapped(clauseText, marginX + 15, y + 22, 1050, 16);
    y += 115;

    // ========================================================
    // 6. IV. FIRMAS OFICIALES (Firmas adjuntadas por el usuario)
    // ========================================================
    y = drawSectionHeader('IV. FIRMAS Y SELLOS CANÓNICOS', y);
    const sigBoxW = 530;
    const sigBoxH = 145;

    // Caja de Firma del Miembro (Izquierda)
    ctx.strokeStyle = '#D1D5DB';
    ctx.strokeRect(marginX, y, sigBoxW, sigBoxH);
    ctx.fillStyle = '#6B7280';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIRMA DEL MIEMBRO / INTERESADO', marginX + sigBoxW / 2, y + 20);

    // Dibujar imagen de firma del miembro (image002_db2baa39.png)
    if (sigMemberImg) {
      ctx.drawImage(sigMemberImg, marginX + sigBoxW / 2 - 60, y + 28, 120, 65);
    }

    ctx.strokeStyle = '#9CA3AF';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(marginX + 60, y + 105);
    ctx.lineTo(marginX + sigBoxW - 60, y + 105);
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText(`${member.firstName} ${member.lastName}`.toUpperCase(), marginX + sigBoxW / 2, y + 122);
    ctx.font = '11px Arial, sans-serif';
    ctx.fillStyle = '#6B7280';
    ctx.fillText(`NIF/DNI: ${member.idDocument || 'Titular'}`, marginX + sigBoxW / 2, y + 137);

    // Caja de Firma del Pastor / Secretaría (Derecha)
    const xPastor = marginX + sigBoxW + 20;
    ctx.strokeStyle = '#D1D5DB';
    ctx.strokeRect(xPastor, y, sigBoxW, sigBoxH);
    ctx.fillStyle = '#6B7280';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.fillText('PASTOR PRESIDENTE / SECRETARÍA GENERAL', xPastor + sigBoxW / 2, y + 20);

    // Dibujar imagen de firma pastoral (image001_99731e4c.png)
    if (sigPastorImg) {
      ctx.drawImage(sigPastorImg, xPastor + sigBoxW / 2 - 50, y + 25, 100, 75);
    }

    ctx.strokeStyle = '#9CA3AF';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xPastor + 60, y + 105);
    ctx.lineTo(xPastor + sigBoxW - 60, y + 105);
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText('IGLESIA ADMM - MADRID', xPastor + sigBoxW / 2, y + 122);
    ctx.font = '11px Arial, sans-serif';
    ctx.fillStyle = '#6B7280';
    ctx.fillText('CONAMAD ESPAÑA • NIF: R2802896G', xPastor + sigBoxW / 2, y + 137);

    y += sigBoxH + 35;

    // ========================================================
    // 7. PIE DE PÁGINA (header.html / footer)
    // ========================================================
    ctx.strokeStyle = '#DA4814';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(marginX, 1670);
    ctx.lineTo(1160, 1670);
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Iglesia ADMM - Madrid  c/ Haya, 2 - 28044 MADRID', 620, 1705);

    // Añadir el canvas al documento PDF como imagen completa A4
    const pngDataUrl = canvas.toDataURL('image/png');
    doc.addImage(pngDataUrl, 'PNG', 0, 0, 210, 297);

    const safeName = `${member.firstName}_${member.lastName}`
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_');
    doc.save(`Ficha_Miembro_ADMM_${safeName}.pdf`);
  } catch (err) {
    console.error('Error al generar la Ficha en PDF:', err);
    throw err;
  }
}
