const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host:   process.env.EMAIL_HOST   || 'smtp.gmail.com',
      port:   process.env.EMAIL_PORT   || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async send({ to, subject, html, attachments = [] }) {
    const info = await this.transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'Shayan Safwan Air International'}" <${process.env.FROM_EMAIL || process.env.EMAIL_USER}>`,
      to, subject, html, attachments,
    });
    console.log('✉️  Email sent:', info.messageId);
    return info;
  }

  async sendTicketConfirmation(ticket, toEmail) {
    const html = `<div style="font-family:Arial;max-width:600px;margin:auto">
      <div style="background:#1e40af;color:white;padding:20px;text-align:center"><h1>SHAYAN SAFWAN AIR INTERNATIONAL</h1><h2>Ticket Confirmation</h2></div>
      <div style="padding:20px">
        <p>Dear <b>${ticket.passenger.name}</b>,</p>
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Ticket #</b></td><td style="padding:8px;border:1px solid #ddd">${ticket.ticketNumber}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>PNR</b></td><td style="padding:8px;border:1px solid #ddd">${ticket.pnr}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Route</b></td><td style="padding:8px;border:1px solid #ddd">${ticket.route}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Airline</b></td><td style="padding:8px;border:1px solid #ddd">${ticket.airline}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Flight Date</b></td><td style="padding:8px;border:1px solid #ddd">${new Date(ticket.flightDate).toLocaleDateString()}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd"><b>Total</b></td><td style="padding:8px;border:1px solid #ddd">৳${ticket.totalAmount.toLocaleString()}</td></tr>
        </table>
        <p style="margin-top:20px">Please arrive at the airport at least 3 hours before departure.</p>
      </div>
      <div style="background:#f1f5f9;padding:15px;text-align:center;font-size:12px;color:#666">Estern Arzoo Complex, 61 Bijoy Nagar, Dhaka</div>
    </div>`;
    return this.send({ to: toEmail, subject: `Ticket Confirmation - ${ticket.ticketNumber}`, html });
  }

  async sendPaymentReminder(customer, amount) {
    const html = `<div style="font-family:Arial;max-width:600px;margin:auto;padding:20px">
      <h2 style="color:#1e40af">Payment Reminder — Shayan Safwan Air International</h2>
      <p>Dear <b>${customer.name}</b>,</p>
      <p>Your outstanding balance is <b style="color:#ef4444">৳${amount.toLocaleString()}</b>. Please settle at your earliest convenience.</p>
      <p>Thank you for your business!</p>
    </div>`;
    return this.send({ to: customer.email, subject: 'Payment Reminder — Shayan Safwan Air International', html });
  }
}

module.exports = new EmailService();
