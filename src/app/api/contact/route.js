import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { validateContact } from "./validate.mjs";

const reply = (status, message, errors) => NextResponse.json({ message, errors }, { status });

export const POST = async (request) => {
  const body = await request.json().catch(() => null);

  // Honeypot: people never see this field, so only bots fill it in.
  if (body?.website) return reply(200, "Message sent. Thank you!");

  const { values, errors } = validateContact(body);
  if (Object.keys(errors).length) return reply(400, "Please check the form.", errors);

  const { SENDER_EMAIL, SENDER_PASSWORD } = process.env;
  if (!SENDER_EMAIL || !SENDER_PASSWORD) {
    console.error("Contact form: SENDER_EMAIL or SENDER_PASSWORD is not set");
    return reply(500, "The message could not be sent.");
  }

  try {
    await nodemailer
      .createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: SENDER_EMAIL, pass: SENDER_PASSWORD },
      })
      .sendMail({
        from: SENDER_EMAIL,
        to: SENDER_EMAIL,
        replyTo: { name: values.name, address: values.email },
        subject: `Portfolio: Message from ${values.name}`,
        text: `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`,
      });
    return reply(200, "Message sent. Thank you!");
  } catch (error) {
    // Log the code only. The full error can contain account details.
    console.error("Contact form: sending failed", error?.code);
    return reply(500, "The message could not be sent.");
  }
};
