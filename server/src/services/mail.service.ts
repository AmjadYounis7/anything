import nodemailer from "nodemailer";
import { env } from "@/config/env";
import { AppError } from "@/utils/AppError";

const { host, port, user, pass, from } = env.smtp;

const transporter =
  host && user && pass
    ? nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      })
    : null;

type InvitationEmail = {
  to: string;
  roomName: string;
  invitedBy: string;
  role: string;
};

export const mailService = {
  async sendInvitation({ to, roomName, invitedBy, role }: InvitationEmail) {
    if (!transporter) {
      throw new AppError(503, "Email is not set up on the server yet.");
    }

    const link = `${env.clientUrl}/dashboard`;
    try {
      await transporter.sendMail({
        from,
        to,
        subject: `${invitedBy} invited you to "${roomName}" on CodeCollab`,
        text:
          `${invitedBy} invited you to join the room "${roomName}" as ${role}.\n\n` +
          `Log in or create an account with this email (${to}), then accept ` +
          `the invitation on your dashboard:\n${link}\n\n` +
          `The invitation expires in 7 days.`,
      });
    } catch (error) {
      console.error("Sending invitation email failed:", error);
      throw new AppError(502, "We couldn't send the email. Please try again.");
    }
  },
};
