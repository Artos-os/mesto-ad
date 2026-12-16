import { createCardElement, updateCardLikes } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { clearValidation, enableValidation } from "./components/validation.js";
import {
  getUserInfo, getCardList, setUserInfo, setUserAvatar,
  addCard, removeCard, changeLikeCardStatus
} from "./components/api.js";

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};
enableValidation(validationSettings);

const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");
const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");
const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");
const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");
const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");
const cardInfoModalWindow = document.querySelector(".popup_type_info");
const cardInfoTitle = cardInfoModalWindow.querySelector(".popup__title");
const cardInfoList = cardInfoModalWindow.querySelector(".popup__info");
const cardInfoText = cardInfoModalWindow.querySelector(".popup__text");
const cardInfoUsers = cardInfoModalWindow.querySelector(".popup__list");
let userId;

const showError = (error) => console.error(error);
const setPending = (form, pending, label) => {
  const button = form.querySelector(".popup__button");
  if (!button.dataset.defaultLabel) button.dataset.defaultLabel = button.textContent.trim();
  button.textContent = pending ? label : button.dataset.defaultLabel;
};
const createInfoString = (term, value) => {
  const item = document.querySelector("#popup-info-definition-template").content.firstElementChild.cloneNode(true);
  item.querySelector(".popup__info-term").textContent = term;
  item.querySelector(".popup__info-description").textContent = value;
  return item;
};
const formatDate = (date) => date.toLocaleDateString("ru-RU", {
  year: "numeric", month: "long", day: "numeric"
});

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};
const handleInfoClick = (cardId) => {
  getCardList().then((cards) => {
    const card = cards.find((item) => item._id === cardId);
    if (!card) throw new Error("Карточка не найдена");
    cardInfoTitle.textContent = card.name;
    cardInfoList.replaceChildren(
      createInfoString("Автор:", card.owner.name),
      createInfoString("Дата создания:", formatDate(new Date(card.createdAt))),
      createInfoString("Количество лайков:", String(card.likes.length))
    );
    cardInfoText.textContent = "Понравилось пользователям:";
    const userTemplate = document.querySelector("#popup-info-user-preview-template");
    cardInfoUsers.replaceChildren(...card.likes.map((user) => {
      const item = userTemplate.content.firstElementChild.cloneNode(true);
      item.textContent = user.name;
      return item;
    }));
    openModalWindow(cardInfoModalWindow);
  }).catch(showError);
};
const handleDeleteCard = (cardId, cardElement) => {
  removeCard(cardId).then(() => cardElement.remove()).catch(showError);
};
const handleLikeCard = (cardId, isLiked, cardElement) => {
  changeLikeCardStatus(cardId, isLiked)
    .then((card) => updateCardLikes(cardElement, card, userId))
    .catch(showError);
};
const renderCard = (data, prepend = false) => {
  const element = createCardElement(data, userId, {
    onPreviewPicture: handlePreviewPicture,
    onLikeIcon: handleLikeCard,
    onDeleteCard: handleDeleteCard,
    onInfoClick: handleInfoClick,
  });
  if (prepend) placesWrap.prepend(element);
  else placesWrap.append(element);
};

profileForm.addEventListener("submit", (evt) => {
  evt.preventDefault();
  setPending(profileForm, true, "Сохранение...");
  setUserInfo({ name: profileTitleInput.value, about: profileDescriptionInput.value })
    .then((user) => {
      profileTitle.textContent = user.name;
      profileDescription.textContent = user.about;
      closeModalWindow(profileFormModalWindow);
    }).catch(showError).finally(() => setPending(profileForm, false));
});
avatarForm.addEventListener("submit", (evt) => {
  evt.preventDefault();
  setPending(avatarForm, true, "Сохранение...");
  setUserAvatar(avatarInput.value).then((user) => {
    profileAvatar.style.backgroundImage = `url("${user.avatar}")`;
    closeModalWindow(avatarFormModalWindow);
    avatarForm.reset();
    clearValidation(avatarForm, validationSettings);
  }).catch(showError).finally(() => setPending(avatarForm, false));
});
cardForm.addEventListener("submit", (evt) => {
  evt.preventDefault();
  setPending(cardForm, true, "Создание...");
  addCard({ name: cardNameInput.value, link: cardLinkInput.value })
    .then((card) => {
      renderCard(card, true);
      closeModalWindow(cardFormModalWindow);
      cardForm.reset();
      clearValidation(cardForm, validationSettings);
    }).catch(showError).finally(() => setPending(cardForm, false));
});

document.querySelector(".profile__edit-button").addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  clearValidation(profileForm, validationSettings);
  openModalWindow(profileFormModalWindow);
});
profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(avatarFormModalWindow);
});
document.querySelector(".profile__add-button").addEventListener("click", () => {
  cardForm.reset();
  clearValidation(cardForm, validationSettings);
  openModalWindow(cardFormModalWindow);
});
document.querySelectorAll(".popup").forEach(setCloseModalWindowEventListeners);

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, user]) => {
    userId = user._id;
    profileTitle.textContent = user.name;
    profileDescription.textContent = user.about;
    profileAvatar.style.backgroundImage = `url("${user.avatar}")`;
    cards.forEach((card) => renderCard(card));
  }).catch(showError);
