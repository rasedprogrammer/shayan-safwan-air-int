const PDFDocument = require('pdfkit');

class PdfService {
  generateTicketPDF(ticket, res) {
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=ticket-${ticket.ticketNumber}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text('Shayan Safwan Air International', { align: 'center' });
    doc.fontSize(10).text('Estern Arzoo Complex, 61 Bijoy Nagar, Dhaka', { align: 'center' });
    doc.moveDown().fontSize(16).text('TICKET INVOICE', { align: 'center', underline: true });
    doc.moveDown();

    const fields = [
      ['Ticket Number', ticket.ticketNumber], ['Passenger', ticket.passenger.name],
      ['Passport', ticket.passenger.passport || '—'], ['Route', ticket.route],
      ['Airline', ticket.airline], ['PNR', ticket.pnr],
      ['Issue Date', new Date(ticket.issueDate).toLocaleDateString()],
      ['Flight Date', new Date(ticket.flightDate).toLocaleDateString()],
      ['Reference', ticket.reference], ['Fare', `৳${ticket.fare.toLocaleString()}`],
      ['Commission', `৳${ticket.commission.toLocaleString()}`],
      ['Total Amount', `৳${ticket.totalAmount.toLocaleString()}`],
    ];

    fields.forEach(([label, value]) => {
      doc.fontSize(11).text(`${label}: `, { continued: true }).text(value, { bold: true });
    });

    doc.end();
  }

  generateReportPDF(title, data, columns, res) {
    const doc = new PDFDocument({ margin: 40, layout: 'landscape' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${title.replace(/\s/g,'-')}.pdf`);
    doc.pipe(res);

    doc.fontSize(16).text('Shayan Safwan Air International', { align: 'center' });
    doc.fontSize(12).text(title, { align: 'center', underline: true });
    doc.fontSize(9).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown();

    // Simple table rendering
    const colW = (doc.page.width - 80) / columns.length;
    columns.forEach((col, i) => {
      doc.rect(40 + i * colW, doc.y, colW, 20).fill('#1e40af');
      doc.fillColor('white').fontSize(8).text(col, 44 + i * colW, doc.y - 15, { width: colW - 4 });
    });
    doc.fillColor('black').moveDown(1.5);

    data.forEach((row, ri) => {
      const y = doc.y;
      if (ri % 2 === 0) doc.rect(40, y, doc.page.width - 80, 18).fill('#f8fafc');
      doc.fillColor('#1e293b');
      columns.forEach((col, i) => {
        doc.fontSize(7).text(String(row[col] || ''), 44 + i * colW, y + 4, { width: colW - 4, lineBreak: false });
      });
      doc.moveDown(1.2);
    });

    doc.end();
  }
}

module.exports = new PdfService();
