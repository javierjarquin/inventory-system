import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Linking, Platform } from 'react-native';
import type { Rental } from '../api/types';

/**
 * Formatea una fecha en formato dd/mm/yyyy
 */
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Formatea un número como moneda
 */
function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Genera el HTML para el PDF de la nota de renta
 */
function generateRentalHTML(rental: Rental): string {
  const totalAmount = rental.items.reduce((sum, item) => sum + item.itemAmount * item.quantity, 0);
  const grandTotal = totalAmount + rental.shippingAmount;

  const itemsHTML = rental.items
    .map(
      (item, index) => `
    <tr style="${index % 2 === 0 ? 'background-color: #f9fafb;' : ''}">
      <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb;">${item.quantity}</td>
      <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb;">${item.productId}</td>
      <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb;">${formatCurrency(item.itemAmount)}</td>
      <td style="padding: 12px 8px; border-bottom: 1px solid #e5e7eb; font-weight: 600;">${formatCurrency(item.itemAmount * item.quantity)}</td>
    </tr>
  `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Nota de Renta - ${rental.customerName}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          padding: 40px 20px;
          color: #111827;
          background-color: #ffffff;
        }

        .container {
          max-width: 800px;
          margin: 0 auto;
        }

        .header {
          text-align: center;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 3px solid #0f766e;
        }

        .header h1 {
          font-size: 32px;
          color: #0f766e;
          margin-bottom: 8px;
          font-weight: 700;
        }

        .header p {
          font-size: 14px;
          color: #6b7280;
        }

        .rental-info {
          background-color: #f0fdf4;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 30px;
          border-left: 4px solid #0f766e;
        }

        .rental-info h2 {
          font-size: 18px;
          color: #0f766e;
          margin-bottom: 16px;
          font-weight: 600;
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .info-item {
          margin-bottom: 8px;
        }

        .info-label {
          font-size: 12px;
          color: #6b7280;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 4px;
        }

        .info-value {
          font-size: 14px;
          color: #111827;
          font-weight: 500;
        }

        .section-title {
          font-size: 18px;
          color: #111827;
          margin-bottom: 16px;
          font-weight: 600;
        }

        .items-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
          background-color: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          overflow: hidden;
        }

        .items-table thead {
          background-color: #0f766e;
          color: #ffffff;
        }

        .items-table th {
          padding: 12px 8px;
          text-align: left;
          font-size: 13px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .items-table td {
          padding: 12px 8px;
          font-size: 14px;
        }

        .totals {
          background-color: #f9fafb;
          padding: 20px;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          font-size: 14px;
        }

        .total-row.grand-total {
          border-top: 2px solid #0f766e;
          margin-top: 12px;
          padding-top: 12px;
          font-size: 18px;
          font-weight: 700;
          color: #0f766e;
        }

        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          text-align: center;
        }

        .footer p {
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 4px;
        }

        ${rental.package ? `
        .package-badge {
          display: inline-block;
          background-color: #0f766e;
          color: #ffffff;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 12px;
        }
        ` : ''}
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Header -->
        <div class="header">
          <h1>LARANTELLA</h1>
          <p>Renta de Mobiliario y Equipos</p>
        </div>

        <!-- Rental Info -->
        <div class="rental-info">
          <h2>Información de la Renta</h2>
          ${rental.package ? `<div class="package-badge">📦 ${rental.package.name}</div>` : ''}
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">Cliente</div>
              <div class="info-value">${rental.customerName}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Teléfono</div>
              <div class="info-value">${rental.customerPhone}</div>
            </div>
            <div class="info-item" style="grid-column: span 2;">
              <div class="info-label">Dirección</div>
              <div class="info-value">${rental.customerAddress}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Fecha de Renta</div>
              <div class="info-value">${formatDate(rental.rentalDate)}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Fecha de Devolución</div>
              <div class="info-value">${formatDate(rental.returnDate)}</div>
            </div>
          </div>
        </div>

        <!-- Items Table -->
        <h3 class="section-title">Productos Rentados</h3>
        <table class="items-table">
          <thead>
            <tr>
              <th>Cantidad</th>
              <th>Producto</th>
              <th>Precio Unitario</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <!-- Totals -->
        <div class="totals">
          <div class="total-row">
            <span>Subtotal de Productos:</span>
            <span>${formatCurrency(totalAmount)}</span>
          </div>
          <div class="total-row">
            <span>Envío:</span>
            <span>${formatCurrency(rental.shippingAmount)}</span>
          </div>
          <div class="total-row grand-total">
            <span>TOTAL:</span>
            <span>${formatCurrency(grandTotal)}</span>
          </div>
        </div>

        ${(() => {
          const payments = rental.payments ?? [];
          const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
          const balance = grandTotal - totalPaid;
          const methodLabels: Record<string, string> = {
            CASH: 'Efectivo', TRANSFER: 'Transferencia', CARD: 'Tarjeta',
            DEPOSIT: 'Depósito', PENDING: 'Pendiente',
          };
          const depositLabels: Record<string, string> = {
            HELD: 'Retenido', RETURNED: 'Devuelto', DEDUCTED: 'Deducido',
          };

          let paymentHTML = '';

          if (rental.depositAmount > 0 || payments.length > 0) {
            paymentHTML += '<div class="totals" style="margin-top: 20px;">';
            paymentHTML += '<h3 class="section-title" style="margin-bottom: 12px;">Información de Pago</h3>';

            if (rental.depositAmount > 0) {
              paymentHTML += `<div class="total-row"><span>Depósito de garantía:</span><span>${formatCurrency(rental.depositAmount)} (${depositLabels[rental.depositStatus ?? ''] ?? 'Sin estado'})</span></div>`;
            }

            if (payments.length > 0) {
              payments.forEach((p) => {
                paymentHTML += `<div class="total-row"><span>${methodLabels[p.paymentMethod] ?? p.paymentMethod} - ${formatDate(p.createdAt)}${p.notes ? ' (' + p.notes + ')' : ''}:</span><span>${formatCurrency(p.amount)}</span></div>`;
              });
              paymentHTML += `<div class="total-row" style="font-weight: 600; border-top: 1px solid #e5e7eb; padding-top: 8px; margin-top: 8px;"><span>Total pagado:</span><span style="color: #16a34a;">${formatCurrency(totalPaid)}</span></div>`;
              paymentHTML += `<div class="total-row" style="font-weight: 700; font-size: 16px;"><span>Saldo pendiente:</span><span style="color: ${balance <= 0 ? '#16a34a' : '#dc2626'};">${formatCurrency(Math.max(balance, 0))}</span></div>`;
            }

            paymentHTML += '</div>';
          }
          return paymentHTML;
        })()}

        <!-- Footer -->
        <div class="footer">
          <p><strong>¡Gracias por tu preferencia!</strong></p>
          <p>Este documento es un comprobante de tu renta.</p>
          <p>Para cualquier duda o aclaración, contáctanos.</p>
          <p style="margin-top: 20px; font-size: 11px;">Documento generado el ${new Date().toLocaleString('es-MX')}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Genera un PDF de la nota de renta
 */
export async function generateRentalPDF(rental: Rental): Promise<string> {
  try {
    const html = generateRentalHTML(rental);

    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    return uri;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('No se pudo generar el PDF');
  }
}

/**
 * Comparte el PDF por WhatsApp
 */
export async function shareRentalPDF(rental: Rental): Promise<void> {
  try {
    // Generar el PDF
    const pdfUri = await generateRentalPDF(rental);

    // Verificar si se puede compartir
    const canShare = await Sharing.isAvailableAsync();

    if (!canShare) {
      throw new Error('La función de compartir no está disponible en este dispositivo');
    }

    // Compartir el PDF
    await Sharing.shareAsync(pdfUri, {
      mimeType: 'application/pdf',
      dialogTitle: `Nota de Renta - ${rental.customerName}`,
      UTI: 'com.adobe.pdf',
    });
  } catch (error) {
    console.error('Error sharing PDF:', error);
    throw error;
  }
}

/**
 * Comparte el PDF directamente por WhatsApp (abre WhatsApp)
 */
export async function shareToWhatsApp(rental: Rental, phoneNumber?: string): Promise<void> {
  try {
    const pdfUri = await generateRentalPDF(rental);

    // Mensaje para WhatsApp
    const message = encodeURIComponent(
      `Hola ${rental.customerName}! 📋\n\nAquí está tu nota de renta de LARANTELLA.\n\n` +
      `📅 Fecha de renta: ${formatDate(rental.rentalDate)}\n` +
      `📅 Fecha de devolución: ${formatDate(rental.returnDate)}\n\n` +
      `Gracias por tu preferencia!`
    );

    // URL de WhatsApp
    let whatsappUrl = `whatsapp://send?text=${message}`;

    if (phoneNumber) {
      // Limpiar el número de teléfono (solo dígitos)
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      whatsappUrl = `whatsapp://send?phone=${cleanPhone}&text=${message}`;
    }

    // Verificar si WhatsApp está instalado
    const supported = await Linking.canOpenURL(whatsappUrl);

    if (supported) {
      // Primero compartir el PDF
      await shareRentalPDF(rental);

      // Luego abrir WhatsApp con el mensaje
      // await Linking.openURL(whatsappUrl);
    } else {
      // Si WhatsApp no está instalado, solo compartir el PDF
      await shareRentalPDF(rental);
    }
  } catch (error) {
    console.error('Error sharing to WhatsApp:', error);
    throw error;
  }
}
