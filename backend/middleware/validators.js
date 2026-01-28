import validator from 'validator';

/**
 * Input validation and sanitization utilities
 * Fixes: Finding #11 (No Input Validation)
 */

/**
 * Sanitize string input - escape HTML and trim
 */
export const sanitizeString = (input) => {
    if (typeof input !== 'string') return '';
    return validator.escape(input.trim());
};

/**
 * Validate and sanitize name (firstName, lastName)
 */
export const validateName = (name, fieldName = 'Name') => {
    if (!name || typeof name !== 'string') {
        return { valid: false, error: `${fieldName} is required` };
    }

    const trimmed = name.trim();

    if (trimmed.length < 2) {
        return { valid: false, error: `${fieldName} must be at least 2 characters` };
    }

    if (trimmed.length > 50) {
        return { valid: false, error: `${fieldName} must be less than 50 characters` };
    }

    // ONLY ALPHABETS ALLOWED (and spaces)
    if (!/^[a-zA-Z\s]+$/.test(trimmed)) {
        return { valid: false, error: `${fieldName} should only contain alphabets` };
    }

    return { valid: true, value: validator.escape(trimmed) };
};

/**
 * Validate email
 */
export const validateEmail = (email) => {
    if (!email || typeof email !== 'string') {
        return { valid: false, error: 'Email is required' };
    }

    const trimmed = email.trim().toLowerCase();

    // CUSTOM EMAIL VALIDATION: Only alphanumeric, @, and . allowed
    // Requirement: "in email only @ and . is allowed in symbols and the alphabet and numeric normally"
    if (!/^[a-zA-Z0-9.]+@[a-zA-Z0-9.]+\.[a-zA-Z]{2,}$/.test(trimmed)) {
        return { valid: false, error: 'Invalid email format. Only alphabets, numbers, @ and . are allowed.' };
    }

    if (!validator.isEmail(trimmed)) {
        return { valid: false, error: 'Invalid email address' };
    }

    if (trimmed.length > 100) {
        return { valid: false, error: 'Email is too long' };
    }

    return { valid: true, value: validator.normalizeEmail(trimmed) };
};

/**
 * Validate phone number
 */
export const validatePhone = (phone) => {
    if (!phone || typeof phone !== 'string') {
        return { valid: false, error: 'Phone is required' };
    }

    const trimmed = phone.trim();

    // ONLY NUMERIC VALUES ALLOWED
    if (!/^[0-9]+$/.test(trimmed)) {
        return { valid: false, error: 'Phone must only contain numeric values' };
    }

    if (trimmed.length < 10 || trimmed.length > 15) {
        return { valid: false, error: 'Phone number must be between 10 and 15 digits' };
    }

    return { valid: true, value: trimmed };
};

/**
 * Validate company/organization name
 */
export const validateCompany = (company) => {
    if (!company || typeof company !== 'string') {
        return { valid: false, error: 'Company is required' };
    }

    const trimmed = company.trim();

    if (trimmed.length < 2) {
        return { valid: false, error: 'Company name must be at least 2 characters' };
    }

    if (trimmed.length > 100) {
        return { valid: false, error: 'Company name must be less than 100 characters' };
    }

    // ONLY ALPHABETS ALLOWED (and spaces)
    if (!/^[a-zA-Z\s]+$/.test(trimmed)) {
        return { valid: false, error: 'Company name should only contain alphabets' };
    }

    return { valid: true, value: validator.escape(trimmed) };
};

/**
 * Validate role/job title
 */
export const validateRole = (role) => {
    if (!role || typeof role !== 'string') {
        return { valid: false, error: 'Role is required' };
    }

    const trimmed = role.trim();

    if (trimmed.length < 2) {
        return { valid: false, error: 'Role must be at least 2 characters' };
    }

    if (trimmed.length > 100) {
        return { valid: false, error: 'Role must be less than 100 characters' };
    }

    // ONLY ALPHABETS ALLOWED (and spaces)
    if (!/^[a-zA-Z\s]+$/.test(trimmed)) {
        return { valid: false, error: 'Role should only contain alphabets' };
    }

    return { valid: true, value: validator.escape(trimmed) };
};

/**
 * Validate file ID format
 */
export const validateFileId = (fileId) => {
    if (!fileId || typeof fileId !== 'string') {
        return { valid: false, error: 'File ID is required' };
    }

    const trimmed = fileId.trim();

    // File IDs should be alphanumeric only
    if (!/^[a-zA-Z0-9]+$/.test(trimmed)) {
        return { valid: false, error: 'Invalid file ID format' };
    }

    if (trimmed.length < 3 || trimmed.length > 50) {
        return { valid: false, error: 'Invalid file ID length' };
    }

    return { valid: true, value: trimmed };
};

/**
 * Validate URL for link generator
 * Fixes: Finding #10 (Phishing via URL)
 */
export const validateFileUrl = (url) => {
    if (!url || typeof url !== 'string') {
        return { valid: false, error: 'URL is required' };
    }

    const trimmed = url.trim();

    // Check URL format
    try {
        const parsedUrl = new URL(trimmed);

        // Only allow http and https
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
            return { valid: false, error: 'Only HTTP and HTTPS URLs are allowed' };
        }

        // Block dangerous file extensions
        const dangerousExtensions = ['.php', '.html', '.htm', '.js', '.exe', '.bat', '.sh', '.cmd', '.ps1', '.vbs'];
        const pathname = parsedUrl.pathname.toLowerCase();

        for (const ext of dangerousExtensions) {
            if (pathname.endsWith(ext)) {
                return { valid: false, error: `Files with ${ext} extension are not allowed for security reasons` };
            }
        }

        // Block localhost and internal IPs in production
        const hostname = parsedUrl.hostname.toLowerCase();
        const blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0', '::1'];

        // Check for internal IP ranges (optional - can be enabled for stricter security)
        // if (blockedHosts.includes(hostname)) {
        //   return { valid: false, error: 'Internal URLs are not allowed' };
        // }

        return { valid: true, value: trimmed };
    } catch (err) {
        // Check for local file paths
        if (trimmed.startsWith('C:/') || trimmed.startsWith('C:\\') ||
            trimmed.startsWith('/Users/') || trimmed.startsWith('~/') ||
            trimmed.match(/^[A-Z]:[\\/]/)) {
            return { valid: false, error: 'Local file paths are not allowed' };
        }

        return { valid: false, error: 'Invalid URL format' };
    }
};

/**
 * Validate lead form data
 */
export const validateLeadData = (data) => {
    const errors = [];
    const sanitized = {};

    const firstName = validateName(data.firstName, 'First name');
    if (!firstName.valid) errors.push(firstName.error);
    else sanitized.firstName = firstName.value;

    const lastName = validateName(data.lastName, 'Last name');
    if (!lastName.valid) errors.push(lastName.error);
    else sanitized.lastName = lastName.value;

    const email = validateEmail(data.email);
    if (!email.valid) errors.push(email.error);
    else sanitized.email = email.value;

    const phone = validatePhone(data.phone);
    if (!phone.valid) errors.push(phone.error);
    else sanitized.phone = phone.value;

    const company = validateCompany(data.company);
    if (!company.valid) errors.push(company.error);
    else sanitized.company = company.value;

    const role = validateRole(data.role);
    if (!role.valid) errors.push(role.error);
    else sanitized.role = role.value;

    const fileId = validateFileId(data.fileId);
    if (!fileId.valid) errors.push(fileId.error);
    else sanitized.fileId = fileId.value;

    return {
        valid: errors.length === 0,
        errors,
        data: sanitized
    };
};

export default {
    sanitizeString,
    validateName,
    validateEmail,
    validatePhone,
    validateCompany,
    validateRole,
    validateFileId,
    validateFileUrl,
    validateLeadData
};
