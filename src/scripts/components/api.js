const config = {
  baseUrl: `https://mesto.nomoreparties.co/v1/${import.meta.env.VITE_MESTO_COHORT_ID}`,
  headers: {
    authorization: import.meta.env.VITE_MESTO_TOKEN,
    "Content-Type": "application/json",
  },
};

const getResponseData = (res) =>
  res.ok ? res.json() : Promise.reject(new Error(`Ошибка: ${res.status}`));

const request = (path, options = {}) =>
  fetch(`${config.baseUrl}${path}`, {
    headers: config.headers,
    ...options,
  }).then(getResponseData);

export const getUserInfo = () => request("/users/me");
export const getCardList = () => request("/cards");
export const setUserInfo = ({ name, about }) =>
  request("/users/me", {
    method: "PATCH",
    body: JSON.stringify({ name, about }),
  });
export const setUserAvatar = (avatar) =>
  request("/users/me/avatar", {
    method: "PATCH",
    body: JSON.stringify({ avatar }),
  });
export const addCard = ({ name, link }) =>
  request("/cards", {
    method: "POST",
    body: JSON.stringify({ name, link }),
  });
export const removeCard = (cardId) =>
  request(`/cards/${cardId}`, { method: "DELETE" });
export const changeLikeCardStatus = (cardId, isLiked) =>
  request(`/cards/likes/${cardId}`, {
    method: isLiked ? "DELETE" : "PUT",
  });
