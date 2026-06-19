// Validation rules matching project specifications
function validateEmail(email) {
  if (!email || typeof email !== 'string') return 'Email is required.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Email format is invalid.';
  return null;
}

function validateName(name) {
  if (!name || typeof name !== 'string') return 'Name is required.';
  if (name.length < 20 || name.length > 60) {
    return 'Name must be between 20 and 60 characters.';
  }
  return null;
}

function validateAddress(address) {
  if (!address || typeof address !== 'string') return 'Address is required.';
  if (address.length > 400) {
    return 'Address cannot exceed 400 characters.';
  }
  return null;
}

function validatePassword(password) {
  if (!password || typeof password !== 'string') return 'Password is required.';
  if (password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least 1 uppercase letter.';
  }
  // Special characters regex
  const specialCharRegex = /[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\';/]/;
  if (!specialCharRegex.test(password)) {
    return 'Password must contain at least 1 special character.';
  }
  return null;
}

// Group validations into schemas
const schemas = {
  register: (body) => {
    const errors = {};
    const emailErr = validateEmail(body.email);
    const nameErr = validateName(body.name);
    const addressErr = validateAddress(body.address);
    const passErr = validatePassword(body.password);

    if (emailErr) errors.email = emailErr;
    if (nameErr) errors.name = nameErr;
    if (addressErr) errors.address = addressErr;
    if (passErr) errors.password = passErr;

    return errors;
  },

  login: (body) => {
    const errors = {};
    const emailErr = validateEmail(body.email);
    if (emailErr) errors.email = emailErr;
    if (!body.password) errors.password = 'Password is required.';
    return errors;
  },

  changePassword: (body) => {
    const errors = {};
    if (!body.oldPassword) errors.oldPassword = 'Old password is required.';
    const passErr = validatePassword(body.newPassword);
    if (passErr) errors.newPassword = passErr;
    return errors;
  },

  addStore: (body) => {
    const errors = {};
    const nameErr = validateName(body.name);
    const emailErr = validateEmail(body.email);
    const addressErr = validateAddress(body.address);

    if (nameErr) errors.name = nameErr;
    if (emailErr) errors.email = emailErr;
    if (addressErr) errors.address = addressErr;

    // Optional ownerId
    if (body.ownerId && isNaN(Number(body.ownerId))) {
      errors.ownerId = 'Owner ID must be a valid number.';
    }
    return errors;
  },

  addUser: (body) => {
    const errors = {};
    const nameErr = validateName(body.name);
    const emailErr = validateEmail(body.email);
    const addressErr = validateAddress(body.address);
    const passErr = validatePassword(body.password);

    if (nameErr) errors.name = nameErr;
    if (emailErr) errors.email = emailErr;
    if (addressErr) errors.address = addressErr;
    if (passErr) errors.password = passErr;

    if (!body.role || !['ADMIN', 'USER', 'STORE_OWNER'].includes(body.role)) {
      errors.role = 'Role must be ADMIN, USER, or STORE_OWNER.';
    }
    return errors;
  },

  rating: (body) => {
    const errors = {};
    const score = Number(body.rating);
    if (isNaN(score) || score < 1 || score > 5) {
      errors.rating = 'Rating must be an integer between 1 and 5.';
    }
    return errors;
  }
};

module.exports = schemas;
