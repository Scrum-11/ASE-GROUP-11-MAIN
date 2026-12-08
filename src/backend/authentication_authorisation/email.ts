import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
});

export async function SendEmail(email: string, code: string){
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Your Verification Code",
        html: `
            <h2>Your Verification Code</h2>
            <p>Use the following code to verify your email address:</p>
            <h3>${code}</h3>
            <p>This code will expire in 5 minutes.</p>
        `,
    });
        
}