export const registrationTemplate = (
  firstName: string,
  lastName: string,
  email: string,
  password: string,
) => ({
  subject: "SMS Registration",
  text: `Please access your SMS account using this credential`,
  html: `
        <p>Welcome ${firstName} ${lastName}, your registration to SMS is set!</p>
        <p> Please access your SMS account using the following credential:</p>
        <p>Email: ${email}</p>
        <p>Password: ${password}</p>    
    `,
});

export const resetPasswordStudentTemplate = (
  firstName: string,
  lastName: string,
  email: string,
  password: string,
) => ({
  subject: "SMS Password Reset",
  text: `Please access your SMS account using this credential`,
  html: `
        <p>Welcome ${firstName} ${lastName}, your password reset to SMS is set!</p>
        <p> Please access your SMS account using the following credential:</p>
        <p>Email: ${email}</p>
        <p>Password: ${password}</p>    
    `,
});


export const passwordResetTemplate = (
  code: string,
) => ({
  subject: "Reset Your Password",
  text: `To reset your password, please use the following code`,
  html: `
        <p>To reset your password, please use the following code:</p>
        <h1>${code}</h1>
    `,
});
