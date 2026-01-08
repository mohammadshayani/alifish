export const sanitizeInput = (input: string): string => {
    return input.replace(/[<>]/g, ""); // Basic XSS prevention
};

export const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

export const validatePassword = (password: string): boolean => {
    // Min 8 chars, at least one number
    return password.length >= 8 && /\d/.test(password);
};
