const moonLogo = document.getElementById("logo");
const imagesContainer = document.querySelector(".images-container");
const saveConfirmed = document.querySelector(".save-confirmed");
const loader = document.querySelector(".loader");
const menuIcon = document.querySelector(".menu-icon");
const navMenu = document.querySelector(".navigation-menu");

// Menu
menuIcon.addEventListener("click", () => {
  menuIcon.classList.toggle("active");
  navMenu.classList.toggle("active");
});

document.querySelectorAll(".navigation-link").forEach((n) =>
  n.addEventListener("click", () => {
    menuIcon.classList.remove("active");
    navMenu.classList.remove("active");
  })
);

// NASA API
const count = 10;
const maxAttempts = 4;

let resultsArray = [];
let favorites = {};
let currentPage = "results";

//Scroll to top, remove loader, show content
function showContent(page) {
  window.scrollTo({ top: 0, behavior: "instant" });
  loader.classList.add("hidden");
  currentPage = page;
}

// Image load promise
function imageLoadPromise(imgElement) {
  return new Promise((resolve, reject) => {
    imgElement.onload = () => {
      resolve();
    };
    imgElement.onerror = () => {
      console.log("Failed image URL:", imgElement.src);
      reject(new Error("Image failed to load."));
    };
  });
}

// Favorites Page
function displayFavorites() {
  if (localStorage.getItem("nasaFavorites")) {
    favorites = JSON.parse(localStorage.getItem("nasaFavorites"));
  }

  imagesContainer.textContent = "";
  const imagePromises = createDOMNodes("favorites");
  Promise.allSettled(imagePromises).then(() => {
    showContent("favorites");
  });
}

// Popup with the full article
function showArticle(result) {
  alert(`Title: ${result.title}\n\nFull explanation: ${result.explanation}`);
}

function createDOMNodes(page) {
  const imagePromises = [];
  // Load ResultsArray or Favorites
  const currentArray =
    page === "results"
      ? resultsArray
      : Object.values(favorites).filter((result) => favorites[result.url]);

  // First set of three
  const blockThreeContainer = document.createElement("div");
  blockThreeContainer.classList.add("block-three-container");
  const imagesBlockContainer = document.createElement("div");
  imagesBlockContainer.classList.add("block-three-images-container");

  // Creating divs
  const newBlockThreeContainer = document.createElement("div");
  newBlockThreeContainer.classList.add("block-three-container");
  const newImagesBlockContainer = document.createElement("div");
  newImagesBlockContainer.classList.add("block-three-images-container");

  // Spacers
  const spacers = [];
  for (let i = 0; i < 4; i++) {
    const spacer = document.createElement("div");
    spacer.classList.add("spacer");
    spacers.push(spacer);
  }

  // Access the spacers using their index
  const spacer1 = spacers[0];
  const spacer2 = spacers[1];
  const spacer3 = spacers[2];
  const spacer4 = spacers[3];

  currentArray.forEach((result, index) => {
    // Card Container
    const card = document.createElement("div");
    card.classList.add("card");
    card.classList.add(`card-${index}`);

    // Link
    const link = document.createElement("a");
    link.href = result.hdurl;
    link.title = "View Full Image";
    link.target = "_blank";

    // Image
    const image = document.createElement("img");
    image.src = result.url;
    image.alt = "NASA Picture of the Day";
    image.loading = "lazy";
    image.classList.add("card-img-top");

    imagePromises.push(imageLoadPromise(image));

    // Card Title
    const cardTitle = document.createElement("h5");
    cardTitle.classList.add("card-title");
    cardTitle.textContent = result.title;

    // Append image and link to the card
    link.appendChild(image);
    card.appendChild(link);

    // Check if currentArray only has favorited items
    const isFavorite = favorites[result.url] ? true : false;
    const isFavoritesPage = currentArray.every((item) => favorites[item.url])
    if (isFavorite && isFavoritesPage) {
      card.classList.add('card-5');
    }

    const isFavoritesOnly = currentArray.every((item) => favorites[item.url]);

    if (index < 3 && page === "results") {
      // Card Title
      cardTitle.classList.add("card-title");
      cardTitle.onclick = () => showArticle(result);
      // Append card title to the card
      card.appendChild(cardTitle);

      // Append the card to the block-three-container
      blockThreeContainer.appendChild(spacer1);
      blockThreeContainer.appendChild(imagesBlockContainer);
      blockThreeContainer.appendChild(spacer2);
      imagesContainer.appendChild(blockThreeContainer);
      // blockThreeContainer.appendChild(card);
      imagesBlockContainer.appendChild(card);
      if (index === 1) {
        card.setAttribute("id", "middle-block");
      }
    } else {
      if (index === 3 || (index === 9 && page === "results")) {
        card.setAttribute("id", "row-left");
        // Create right-side div
        const rightSide = document.createElement("h5");
        rightSide.classList.add("right-side");
        // Footer Container
        const footer = document.createElement("small");
        footer.classList.add("text-muted");
        // Date
        const date = document.createElement("span");
        date.textContent = result.date;
        // Truncate the explanation text to the first 2 sentences
        const truncatedExplanation = result.explanation
          .match(/(?:[^\.!\?]+[\.!\?]+){0,2}/g)[0]
          .trim();

        // Card Text
        const cardText = document.createElement("p");
        cardText.textContent = truncatedExplanation;
        // Read more button
        const readMoreButton = document.createElement("button");
        readMoreButton.textContent = "→ Read more";
        readMoreButton.classList.add("read-more-btn");
        readMoreButton.onclick = () => showArticle(result);
        // Append elements to the card
        footer.append(date);
        rightSide.appendChild(cardTitle);
        rightSide.appendChild(footer);
        rightSide.appendChild(cardText);
        rightSide.appendChild(readMoreButton);
        card.appendChild(rightSide);
        imagesContainer.appendChild(card);
      } else if (index === 4 && page === "results") {
        card.setAttribute("id", "row-right");
        // Create left-side div
        const leftSide = document.createElement("h5");
        leftSide.classList.add("left-side");

        // Footer Container
        const footer = document.createElement("small");
        footer.classList.add("text-muted");
        // Date
        const date = document.createElement("span");
        date.textContent = result.date;
        // Truncate the explanation text to the first 2 sentences
        const truncatedExplanation = result.explanation
          .match(/(?:[^\.!\?]+[\.!\?]+){0,3}/g)[0]
          .trim();
        // Card Text
        const cardText = document.createElement("p");
        cardText.textContent = truncatedExplanation;
        // Read more button
        const readMoreButton = document.createElement("button");
        readMoreButton.textContent = "→ Read more";
        readMoreButton.classList.add("read-more-btn");
        readMoreButton.onclick = () => showArticle(result);
        // Append elements to the card
        footer.append(date);
        leftSide.appendChild(cardTitle);
        leftSide.appendChild(footer);
        leftSide.appendChild(cardText);
        leftSide.appendChild(readMoreButton);
        card.appendChild(leftSide);
        imagesContainer.appendChild(card);
      } else if (index >= 6 && index <= 8 && page === "results") {
        // Card Title
        cardTitle.classList.add("card-title-block");
        cardTitle.onclick = () => showArticle(result);
        // Append
        card.appendChild(cardTitle);
        newBlockThreeContainer.appendChild(spacer3);
        newBlockThreeContainer.appendChild(newImagesBlockContainer);
        newBlockThreeContainer.appendChild(spacer4);
        imagesContainer.appendChild(newBlockThreeContainer);
        newImagesBlockContainer.appendChild(card);

        if (index === 7) {
          card.setAttribute("id", "middle-block");
        }
      } else if (isFavoritesOnly || index === 5) {
        // Card Body
        const cardBody = document.createElement("div");
        cardBody.classList.add("card-body");
        // Save Text
        const saveText = document.createElement("p");
        saveText.classList.add("clickable", "favorites");
        // Favorites
        const isFavorite = favorites[result.url] ? true : false;
        if (isFavorite) {
          saveText.textContent = "Remove Favorite";
          saveText.setAttribute("onclick", `toggleFavorite('${result.url}')`);
        } else {
          saveText.textContent = "Add To Favorites";
          saveText.setAttribute(
            "onclick",
            `toggleFavorite('${result.url}', this)`
          );
        }
        // Card Text
        const cardText = document.createElement("p");
        cardText.textContent = result.explanation;
        // Footer Container
        const footer = document.createElement("small");
        footer.classList.add("text-muted");
        // Date
        const date = document.createElement("span");
        date.textContent = result.date;
        // Copyright
        const copyrightResult =
          result.copyright === undefined ? "" : result.copyright;
        const copyright = document.createElement("span");
        copyright.classList.add("copyright");
        copyright.textContent = ` ${copyrightResult}`;
        // Append
        footer.append(date, copyright);
        cardBody.append(cardTitle, saveText, cardText, footer);
        card.append(cardBody);
        imagesContainer.appendChild(card);
      }
    }
  });
  return imagePromises;
}

async function updateDOM(page) {
  // Get Favorites from localStorage
  if (localStorage.getItem("nasaFavorites")) {
    favorites = JSON.parse(localStorage.getItem("nasaFavorites"));
  }
  // Reset DOM, Create DOM Nodes, Show Content
  imagesContainer.textContent = "";
  const imagePromises = createDOMNodes(page);
  // allSettled: one broken image must not keep the loader up forever
  await Promise.allSettled(imagePromises);
  showContent(page);
}

// Shown when NASA can't be reached, instead of loading forever
function showError() {
  loader.classList.add("hidden");
  imagesContainer.textContent = "";
  const message = document.createElement("h2");
  message.textContent =
    "NASA's images could not be loaded right now. Please try again in a moment.";
  imagesContainer.appendChild(message);
}

// Get 10 Images from NASA API
async function getNasaPictures() {
  // Show Loader
  loader.classList.remove("hidden");
  // Keep fetching until there's 10 valid images, giving up after a few failed tries
  let attempts = 0;
  while (resultsArray.length < count && attempts < maxAttempts) {
    attempts++;
    try {
      const response = await fetch("/.netlify/functions/getImages");
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
      }
      // Keep only still images that aren't already in the list
      const validResults = data.filter((result) => {
        return (
          result.media_type === "image" &&
          result.url &&
          !resultsArray.some((item) => item.url === result.url)
        );
      });
      // Add the valid results to the resultsArray
      resultsArray.push(...validResults);
    } catch (error) {
      // Catch error here
      console.log("error fetching images:", error);
    }
  }
  if (resultsArray.length === 0) {
    showError();
    return;
  }
  resultsArray = resultsArray.slice(0, count);
  await updateDOM("results");
}

// Add result to Favorites
function saveFavorite(itemUrl, element) {
  // Loop through Results Array to select Favorite
  resultsArray.forEach((item) => {
    if (item.url.includes(itemUrl) && !favorites[itemUrl]) {
      favorites[itemUrl] = item;
      // Show Save Confirmation for 2 seconds
      saveConfirmed.hidden = false;
      setTimeout(() => {
        saveConfirmed.hidden = true;
      }, 2000);
      // Set Favorites in localStorage
      localStorage.setItem("nasaFavorites", JSON.stringify(favorites));
      element.textContent = "Remove Favorite";
      element.setAttribute("onclick", `toggleFavorite('${itemUrl}', this)`);
    }
  });
}

// Load More
async function loadMore() {
  loader.classList.remove("hidden");
  resultsArray = [];
  await getNasaPictures();
}

moonLogo.addEventListener("click", loadMore);

//Remove item from Favorites
function removeFavorite(itemUrl, element) {
  if (favorites[itemUrl]) {
    delete favorites[itemUrl];
    // Set Favorites in localStorage
    localStorage.setItem("nasaFavorites", JSON.stringify(favorites));
    if (element) {
      element.textContent = "Add To Favorites";
      element.setAttribute("onclick", `toggleFavorite('${itemUrl}', this)`);
    }
    // Only update the DOM if we are on the favorites page
    if (currentPage === "favorites") {
      updateDOM("favorites");
    }
  }
}

// Toggle Favorites
function toggleFavorite(itemUrl, element) {
  if (favorites[itemUrl]) {
    removeFavorite(itemUrl, element);
  } else {
    saveFavorite(itemUrl, element);
  }
}

// On load
getNasaPictures();
