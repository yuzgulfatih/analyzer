
export const mailContent = (qrCodeBase64: string) => {

    const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>QR Kod Maili</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; padding: 20px;">
    <h2>QR Kodunuz</h2>
    <p>Bu QR kodu tarayarak ilgili bağlantıya ulaşabilirsiniz:</p>
    <div style="text-align: center;">
    <!-- QR Kod Resmi -->
    <img 
    src="cid:qrCodeImage" 
    alt="QR Code" 
    style="width: 200px; height: 200px; margin: 20px auto;"
    />
    </div>
    <p style="text-align: center;">
    <strong>Bu QR kodu tarayarak bağlantıya ulaşabilirsiniz.</strong>
    </p>
    </body>
    </html>
    `;
    return htmlContent;
}