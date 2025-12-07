export interface registerAdminDTO {
    name: string;
    email: string;
    password: string;
}

export interface registerStudentDTO {
    firstName: string;
    lastName: string;
    gender: "Male" | "Female";
    email: string;
}

export interface loginDTO{
    email: string;
    password: string;
    userAgent?: string | undefined;
}

export interface forgotPasswordDTO{
    otp: string;
    email: string;
    password: string;
    confirmPassword: string;

}

export interface resetPasswordDTO{
    user: any;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export interface changePasswordDTO{
    email: string,
    otp: string,
    newPassword: string,
    confirmPassword: string
}