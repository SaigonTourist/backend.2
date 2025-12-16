import nodemailer from 'nodemailer';
import { EMAIL_USER, EMAIL_PASS, EMAIL_SERVICE, FRONTEND_URL } from '../../config/config.js';

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransporter({
            service: EMAIL_SERVICE || 'gmail',
            auth: {
                user: EMAIL_USER,
                pass: EMAIL_PASS
            }
        });

        this.verifyConnection();
    }

    async verifyConnection() {
        try {
            await this.transporter.verify();
            console.log('📧 Servicio de email configurado correctamente');
        } catch (error) {
            console.error('❌ Error configurando servicio de email:', error);
        }
    }

    async sendPasswordResetEmail(email, resetToken) {
        const resetUrl = `${FRONTEND_URL}/reset-password/${resetToken}`;

        const mailOptions = {
            from: `"E-commerce Support" <${EMAIL_USER}>`,
            to: email,
            subject: 'Recuperación de Contraseña',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">Recuperación de Contraseña</h2>
                    <p>Has solicitado restablecer tu contraseña.</p>
                    <p>Haz clic en el siguiente enlace para crear una nueva contraseña:</p>
                    <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">
                        Restablecer Contraseña
                    </a>
                    <p style="margin-top: 20px;">O copia y pega este enlace en tu navegador:</p>
                    <p style="word-break: break-all;">${resetUrl}</p>
                    <p style="color: #666; margin-top: 30px;">
                        <strong>Importante:</strong> Este enlace expirará en 1 hora.
                    </p>
                    <p style="color: #666;">Si no solicitaste este cambio, puedes ignorar este correo.</p>
                </div>
            `
        };

        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('Email enviado:', info.messageId);
            return info;
        } catch (error) {
            console.error('Error enviando email:', error);
            throw error;
        }
    }

    async sendPurchaseConfirmation(email, ticket) {
        const mailOptions = {
            from: `"E-commerce" <${EMAIL_USER}>`,
            to: email,
            subject: `Confirmación de Compra - Orden #${ticket.code}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333;">¡Gracias por tu compra!</h2>
                    <p>Tu orden ha sido procesada exitosamente.</p>
                    <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p><strong>Número de Orden:</strong> ${ticket.code}</p>
                        <p><strong>Fecha:</strong> ${new Date(ticket.purchase_datetime).toLocaleString()}</p>
                        <p><strong>Total:</strong> $${ticket.amount.toFixed(2)}</p>
                    </div>
                    <h3>Productos:</h3>
                    <ul>
                        ${ticket.products.map(item => `
                            <li>${item.quantity}x Producto ID: ${item.product}</li>
                        `).join('')}
                    </ul>
                </div>
            `
        };

        try {
            const info = await this.transporter.sendMail(mailOptions);
            return info;
        } catch (error) {
            console.error('Error enviando email de confirmación:', error);
            throw error;
        }
    }
}

export default new EmailService();