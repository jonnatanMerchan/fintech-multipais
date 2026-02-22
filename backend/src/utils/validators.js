export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validateDocument = (doc, countryCode) => {
  const patterns = {
    CO: /^\d{11}$/, // CC
    ES: /^\d{8}[A-Z]$/, // DNI
    PT: /^\d{9}$/, // NIF
  };
  
  const pattern = patterns[countryCode];
  return pattern ? pattern.test(doc) : false;
};
