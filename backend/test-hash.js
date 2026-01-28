import bcrypt from 'bcryptjs';

const hash = '$2a$10$XQxBtBm5rDv5Ig5aLVG9yOmPDFMPkqz9YfPxLR7mVaLJPuJYQR5Uy';
const password = 'admin123';

const match = await bcrypt.compare(password, hash);
console.log('Password match:', match);

const newHash = await bcrypt.hash('admin123', 10);
console.log('New hash for admin123:', newHash);
