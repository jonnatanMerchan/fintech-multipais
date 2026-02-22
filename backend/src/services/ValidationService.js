import { getRules } from '../domain/rules/index.js';

export class ValidationService {
  validate(countryCode, data) {
    const rules = getRules(countryCode);
    return rules.evaluateRequest(data);
  }
}
