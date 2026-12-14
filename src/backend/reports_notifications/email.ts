import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
});

export async function SendEmail(email: string, title: string,content: string){
    console.log("should be emailing...")
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: title,
        html: `
            <h2>${title}</h2>
            <p>${content}</p>
            
        `,
    });
    
        
}