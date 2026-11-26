const API_URL = 'https://automationexercise.com/api';

export class EnvironmentConfig {
  static getApiUrl(): string {
    return API_URL;
  }
}

export default EnvironmentConfig;
