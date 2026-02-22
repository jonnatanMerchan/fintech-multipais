import { ICAProvider } from './ICAProvider.js';
import { BBVAProvider } from './BBVAProvider.js';

export const getProvider = (countryCode) => {
  const providers = {
    CO: new ICAProvider(),
    ES: new BBVAProvider(),
  };
  
  if (!providers[countryCode]) {
    throw new Error(`No provider for country: ${countryCode}`);
  }
  
  return providers[countryCode];
};
