export const defaultEmailFormat = (name = null, userName = null, content = null ) => {
    return   `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #00786f; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
            .content { padding: 20px; background-color: #f9f9f9; border-radius: 0 0 5px 5px; }
            .button { display: inline-block; padding: 10px 20px; background-color: #00786f; color: white; text-decoration: none; border-radius: 5px; color: white !important; }
            .button:link, 
            .button:visited, 
            .button:hover, 
            .button:active {
              color: white !important;
            }
            .footer { margin-top: 20px; font-size: 12px; text-align: center; color: #777; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${name || 'Constructify!'}</h1>
          </div>
          <div class="content">
            <p>Hi <strong>${userName || 'User'}</strong>,</p>
            ${content || 'This is an automated Message from server.'}
            <p>If you have any questions, feel free to reply to this email.</p>
            <p>Best regards,<br>The Constructify Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Constructify. All rights reserved.</p>
            <p>${process.env.APP_URL}</p>
          </div>
        </body>
        </html>`
}