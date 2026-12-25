import { apiClient, processError } from './apiClient';

class Api {

// функция получения информации пользователя
  getUserInfo() {
    return apiClient.get('users/me')
      .then(res => res.data)
      .catch(processError);
  }

// функция установки новой информации пользователя  
  setUserInfo(userData) {
    return apiClient.patch(`users/me`, userData)
      .then(res => res.data)
      .catch(processError);
  }

// функция установки нового аватара пользователя
  setUserAvatar(userData) {
    return apiClient.patch(`users/me/avatar`, userData)
      .then(res => res.data)
      .catch(processError);
  }

// функция получения информации о карточках
  getInitialCards() {
    return apiClient.get(`cards`)
      .then(res => res.data)
      .catch(processError);
  }
// функция добавления новой карточки
  addCard(cardData) {
    return apiClient.post(`cards`, cardData)
      .then(res => res.data)
      .catch(processError);
  }

// функция удаления карточки
  removeCard(idCard) {
    return apiClient.delete(`cards/${idCard}`)
      .then(res => res.data)
      .catch(processError);
  }

// функция добавления/удаления лайка карточки
  changeLikeCardStatus(idCard, isLiked) {
    if(isLiked) {
      return apiClient.delete(`cards/${idCard}/likes`)
        .then(res => res.data)
        .catch(processError);
    } else {
      return apiClient.put(`cards/${idCard}/likes`)
        .then(res => res.data)
        .catch(processError);
    }
  }
  
}

const api = new Api ()


export default api
