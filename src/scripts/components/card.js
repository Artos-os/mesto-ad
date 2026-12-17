const getTemplate = () =>
  document.querySelector("#card-template").content.querySelector(".card").cloneNode(true);

export const updateCardLikes = (cardElement, cardData, userId) => {
  const likeButton = cardElement.querySelector(".card__like-button");
  const likeCount = cardElement.querySelector(".card__like-count");
  likeButton.classList.toggle(
    "card__like-button_is-active",
    cardData.likes.some((user) => user._id === userId)
  );
  likeCount.textContent = cardData.likes.length;
};

export const removeCardElement = (cardElement) => {
  cardElement.remove();
};

export const createCardElement = (
  data,
  userId,
  { onPreviewPicture, onLikeIcon, onDeleteCard, onInfoClick }
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const infoButton = cardElement.querySelector(".card__control-button_type_info");
  const cardImage = cardElement.querySelector(".card__image");

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;
  updateCardLikes(cardElement, data, userId);

  if (data.owner._id !== userId) deleteButton.remove();
  else deleteButton.addEventListener("click", () => onDeleteCard(data._id, cardElement));

  likeButton.addEventListener("click", () =>
    onLikeIcon(data._id, likeButton.classList.contains("card__like-button_is-active"), cardElement)
  );
  cardImage.addEventListener("click", () => onPreviewPicture(data));
  infoButton.addEventListener("click", () => onInfoClick(data._id));
  return cardElement;
};
