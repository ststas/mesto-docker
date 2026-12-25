import { apiClient, processError } from './apiClient';

class Auth {

// функция отправки данных для регистрации пользователя
  register (email, password) {
    return apiClient.post(`signup`, {email, password})
      .then(res => res.data)
      .catch(processError);
  }

// функция отправки данных для авторизации пользователя
  authorize (email, password) {
    return apiClient.post(`signin`, {email, password})
      .then(res => res.data)
      .catch(processError);
  }
// функция выхода из аккаунта 
  logout () {
    return apiClient.delete(`signout`)
      .then(res => res.data)
      .catch(processError);
  }
// функция отправки данных для проверки валидности токена  
  checkToken() {
    return apiClient.get(`users/me`)
      .then(res => res.data)
      .catch(processError);
  }

}  

const auth = new Auth()

export default auth
