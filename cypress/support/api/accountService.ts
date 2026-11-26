import RoutesConfig from '../config/routes';
import type { Account, ApiBody, Credentials, UserDetailBody } from '../types';
import { request } from './httpClient';

const { createAccount, deleteAccount, updateAccount, getUserDetailByEmail, verifyLogin } =
  RoutesConfig.api;

/** Remove campos ausentes, para cenários negativos enviarem só o que foi informado. */
const defined = <T extends object>(data: T): Partial<T> =>
  Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined)) as Partial<T>;

export class AccountService {
  static create(account: Partial<Account>) {
    return request<ApiBody>({ method: 'POST', url: createAccount, form: true, body: account });
  }

  /** Sem argumento, consulta SEM o parâmetro email (cenário negativo). */
  static getByEmail(email?: string) {
    return request<UserDetailBody>({
      method: 'GET',
      url: getUserDetailByEmail,
      qs: defined({ email }),
    });
  }

  static verifyLogin(credentials: Partial<Credentials>, method: string = 'POST') {
    return request<ApiBody>({ method, url: verifyLogin, form: true, body: credentials });
  }

  static update(account: Partial<Account>) {
    return request<ApiBody>({ method: 'PUT', url: updateAccount, form: true, body: account });
  }

  /** Aceita credenciais parciais para os cenários negativos (ex.: sem e-mail). */
  static delete(credentials: Partial<Credentials>) {
    return request<ApiBody>({
      method: 'DELETE',
      url: deleteAccount,
      form: true,
      body: defined({ email: credentials.email, password: credentials.password }),
    });
  }
}
