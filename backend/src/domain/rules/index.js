import { ColombiaRules } from './Colombia.js';
import { SpainRules } from './Spain.js';

export const getRules = (countryCode) => {
  const rules = {
    CO: new ColombiaRules(),
    ES: new SpainRules(),
  };
  
  if (!rules[countryCode]) {
    throw new Error(`Unsupported country: ${countryCode}`);
  }
  
  return rules[countryCode];
};
