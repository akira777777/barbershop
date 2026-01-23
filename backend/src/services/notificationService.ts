import TelegramBot from 'node-telegram-bot-api';
import nodemailer from 'nodemailer';
import { Booking, Service, Barber, Customer } from '@prisma/client';
import { config } from '../config/environment.js';

type BookingWithDetails = Booking & {
    service: Service;
    barber: Barber;
    customer: Customer | null;
};

class NotificationService {
    private telegramBot: TelegramBot | null = null;
    private mailer: nodemailer.Transporter | null = null;

    constructor() {
        // Initialize Telegram Bot
        if (config.telegramBotToken) {
            this.telegramBot = new TelegramBot(config.telegramBotToken, { polling: false });
        }

        // Initialize Nodemailer
        if (config.smtp.host && config.smtp.user && config.smtp.pass) {
            this.mailer = nodemailer.createTransport({
                host: config.smtp.host,
                port: config.smtp.port || 587,
                secure: config.smtp.secure || false,
                auth: {
                    user: config.smtp.user,
                    pass: config.smtp.pass,
                },
            });
        }
    }

    async sendBookingConfirmation(booking: BookingWithDetails): Promise<void> {
        const { customer, service, barber, date, time } = booking;
        const formattedDate = new Date(date).toLocaleDateString('ru-RU');

        // 1. Send Email to Customer (if email exists)
        if (this.mailer && customer?.email) {
            try {
                await this.mailer.sendMail({
                    from: config.smtp.user,
                    to: customer.email,
                    subject: 'Подтверждение записи | Blade & Fade',
                    text: `Здравствуйте, ${customer.name}!\n\nВы успешно записаны на услугу "${service.name}" к мастеру ${barber.name}.\n\nДата: ${formattedDate}\nВремя: ${time}\n\nЖдем вас!`,
                    html: `
                        <h1>Подтверждение записи</h1>
                        <p>Здравствуйте, <strong>${customer.name}</strong>!</p>
                        <p>Вы успешно записаны на услугу <strong>${service.name}</strong> к мастеру <strong>${barber.name}</strong>.</p>
                        <p>📅 <strong>Дата:</strong> ${formattedDate}</p>
                        <p>⏰ <strong>Время:</strong> ${time}</p>
                        <br>
                        <p>Ждем вас в Blade & Fade!</p>
                    `,
                });
                console.log(`📧 Email confirmation sent to ${customer.email}`);
            } catch (error) {
                console.error('❌ Failed to send email confirmation:', error);
            }
        }

        // 2. Send Telegram Notification to Admin (if configured)
        if (this.telegramBot && config.telegramChatId) {
            try {
                const message = `
🔔 *Новая запись!*

👤 Клиент: ${booking.customerName}
📞 Телефон: ${booking.customerPhone}
✂️ Услуга: ${service.name}
💈 Мастер: ${barber.name}
📅 Дата: ${formattedDate}
⏰ Время: ${time}
${booking.specialRequests ? `📝 Комментарий: ${booking.specialRequests}` : ''}
                `.trim();

                await this.telegramBot.sendMessage(config.telegramChatId, message, {
                    parse_mode: 'Markdown',
                });
                console.log('✈️ Telegram notification sent to admin');
            } catch (error) {
                console.error('❌ Failed to send Telegram notification:', error);
            }
        }
    }
}

export const notificationService = new NotificationService();
