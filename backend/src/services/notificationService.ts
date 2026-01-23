import TelegramBot from 'node-telegram-bot-api';
import nodemailer from 'nodemailer';
import { Booking, Service, Barber, Customer } from '@prisma/client';

// Define a type for the booking with included relations
export type BookingWithDetails = Booking & {
    service: Service;
    barber: Barber;
    customer: Customer | null;
};

export class NotificationService {
    private bot: TelegramBot | null = null;
    private transporter: nodemailer.Transporter | null = null;
    private telegramChatId: string | null = null;

    constructor() {
        // Initialize Telegram Bot
        const token = process.env.TELEGRAM_BOT_TOKEN;
        const chatId = process.env.TELEGRAM_CHAT_ID;

        if (token && chatId) {
            this.bot = new TelegramBot(token, { polling: false });
            this.telegramChatId = chatId;
        }

        // Initialize Nodemailer
        const smtpHost = process.env.SMTP_HOST;
        const smtpPort = process.env.SMTP_PORT;
        const smtpUser = process.env.SMTP_USER;
        const smtpPass = process.env.SMTP_PASS;

        if (smtpHost && smtpUser && smtpPass) {
            this.transporter = nodemailer.createTransport({
                host: smtpHost,
                port: Number(smtpPort) || 587,
                secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
                auth: {
                    user: smtpUser,
                    pass: smtpPass,
                },
            });
        }
    }

    async sendBookingConfirmation(booking: BookingWithDetails): Promise<void> {
        const { date, time, customerName, service, barber, customer } = booking;
        const formattedDate = new Date(date).toLocaleDateString('ru-RU');

        const messageText = `
🔔 *Новая запись подтверждена!*

📅 Дата: ${formattedDate}
⏰ Время: ${time}
👤 Клиент: ${customerName}
✂️ Услуга: ${service.name}
💈 Мастер: ${barber.name}
        `.trim();

        const emailText = messageText.replace(/\*/g, ''); // Strip markdown for plain text email

        // Send Email to Customer
        if (this.transporter && customer?.email) {
            try {
                await this.transporter.sendMail({
                    from: `"Blade & Fade Barbershop" <${process.env.SMTP_USER}>`,
                    to: customer.email,
                    subject: 'Подтверждение записи | Blade & Fade',
                    text: emailText,
                    html: `
                        <h2>Ваша запись подтверждена!</h2>
                        <p><strong>Дата:</strong> ${formattedDate}</p>
                        <p><strong>Время:</strong> ${time}</p>
                        <p><strong>Услуга:</strong> ${service.name}</p>
                        <p><strong>Мастер:</strong> ${barber.name}</p>
                        <br>
                        <p>Ждем вас!</p>
                    `,
                });
                console.log(`Email confirmation sent to ${customer.email}`);
            } catch (error) {
                console.error('Failed to send email confirmation:', error);
            }
        }

        // Send Telegram Notification (Admin/Channel)
        if (this.bot && this.telegramChatId) {
            try {
                await this.bot.sendMessage(this.telegramChatId, messageText, {
                    parse_mode: 'Markdown',
                });
                console.log(`Telegram notification sent to ${this.telegramChatId}`);
            } catch (error) {
                console.error('Failed to send Telegram notification:', error);
            }
        }
    }
}

export const notificationService = new NotificationService();
