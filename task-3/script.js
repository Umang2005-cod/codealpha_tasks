/**
 * Aether Gallery — Core JavaScript Controller
 * Fully interactive image gallery featuring combined searching/filtering,
 * lazy loading, and an animated lightbox with keyboard navigation loops.
 */

// 1. Curated Portfolio Image Data (12 High-Quality Curated Items)
const GALLERY_DATA = [
  {
    id: 1,
    title: "Alpine Mirror Lake",
    category: "nature",
    description: "A crystal-clear glacial lake mirroring majestic, snow-capped peaks under a serene morning sky.",
    src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 2,
    title: "Sunlit Redwood Path",
    category: "nature",
    description: "Golden rays breaking through towering ancient redwood trees onto a tranquil forest trail.",
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 3,
    title: "Curious Red Fox",
    category: "animals",
    description: "A vibrant red fox resting on dry leaves, capturing a rare moment of wild curiosity and calm.",
    src: "https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 4,
    title: "Pride of the Serengeti",
    category: "animals",
    description: "A powerful close-up of a majestic male lion observing the open savannah at dusk.",
    src: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 5,
    title: "Santorini Cliffside Coast",
    category: "travel",
    description: "Classic blue-domed churches and whitewashed houses overlooking the deep caldera waters in Greece.",
    src: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 6,
    title: "Golden Hour Pagoda",
    category: "travel",
    description: "A historic temple pagoda framed by brilliant autumn foliage during sunset in Kyoto, Japan.",
    src: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 7,
    title: "Cyberpunk Developer Station",
    category: "technology",
    description: "A sleek workspace featuring mechanical keyboards, glowing custom neon ambient lights, and code screens.",
    src: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 8,
    title: "Quantum Processor Board",
    category: "technology",
    description: "Macro photography of a high-performance integrated circuit and glowing light paths.",
    src: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 9,
    title: "Artisanal Brioche Burger",
    category: "food",
    description: "A towering gourmet burger featuring melted cheddar, fresh veggies, and a toasted sesame brioche bun.",
    src: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 10,
    title: "Buttermilk Pancake stack",
    category: "food",
    description: "Fluffy pancakes layered with fresh strawberries, blueberries, and a drizzle of pure maple syrup.",
    src: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 11,
    title: "Sahara Dunes Safari",
    category: "travel",
    description: "Windswept orange desert sands fading into the horizon under a burning desert sun.",
    src: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 12,
    title: "Cosmic Aurora Borealis",
    category: "nature",
    description: "Vibrant emerald northern lights dancing across a starry winter sky over snow-laden pines.",
    src: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1200&q=85"
  }
];

// 2. DOM Elements
const galleryGrid = document.getElementById("galleryGrid");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const filterTabs = document.getElementById("filterTabs");
const displayedCountEl = document.getElementById("displayedCount");
const totalCountEl = document.getElementById("totalCount");

// Lightbox DOM Elements
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxTag = document.getElementById("lightboxTag");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxDesc = document.getElementById("lightboxDesc");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

// 3. Application State Variables
let activeCategory = "all";
let searchQuery = "";
let filteredImages = [...GALLERY_DATA];
let currentLightboxIndex = 0;
let isSwitchingImage = false; // Prevents spam clicks during lightbox transitions

// 4. Initialization
document.addEventListener("DOMContentLoaded", () => {
  // Set total count in statistics
  totalCountEl.textContent = GALLERY_DATA.length;
  
  // Render full gallery initially
  filterGallery();
  
  // Bind all event listeners
  setupEventListeners();
});

// 5. Render Gallery Cards
function renderGallery(images) {
  galleryGrid.innerHTML = "";
  
  if (images.length === 0) {
    renderNoResults();
    updateStatsDisplay(0);
    return;
  }

  images.forEach((item, index) => {
    // Create card markup structure
    const card = document.createElement("article");
    card.className = "card-wrapper";
    card.setAttribute("tabindex", "0"); // Accessible keyboard navigation
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View details for ${item.title}`);
    card.id = `card-${item.id}`;

    card.innerHTML = `
      <div class="img-container">
        <img 
          src="${item.src}" 
          alt="${item.title}" 
          class="gallery-img" 
          loading="lazy"
        >
      </div>
      <div class="card-overlay">
        <div class="card-meta">
          <span class="category-tag">${item.category}</span>
        </div>
        <h3 class="card-title">${item.title}</h3>
        <p class="card-desc">${item.description}</p>
      </div>
    `;

    // Click handler to open Lightbox
    card.addEventListener("click", () => {
      openLightbox(index);
    });

    // Support entering with keyboard Enter/Space keys
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(index);
      }
    });

    // Image Entrance Fade-In Controller
    const imgElement = card.querySelector(".gallery-img");
    const container = card.querySelector(".img-container");
    
    if (imgElement.complete) {
      imgElement.classList.add("loaded");
      container.classList.add("loaded");
    } else {
      imgElement.addEventListener("load", () => {
        imgElement.classList.add("loaded");
        container.classList.add("loaded");
      });
    }

    galleryGrid.appendChild(card);
  });

  updateStatsDisplay(images.length);
}

// 6. Empty State Render
function renderNoResults() {
  galleryGrid.innerHTML = `
    <div class="no-results" id="noResultsState">
      <svg class="no-results-icon" viewBox="0 0 24 24">
        <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        <path d="M0 0h24v24H0V0z" fill="none"/>
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="red" opacity="0.3"/>
      </svg>
      <h3>No matches found</h3>
      <p>We couldn't find anything matching "${searchQuery}" in category "${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}". Try typing a different query.</p>
    </div>
  `;
}

// 7. Update stats counts
function updateStatsDisplay(count) {
  displayedCountEl.textContent = count;
}

// 8. Filter & Search Combined Engine
function filterGallery() {
  filteredImages = GALLERY_DATA.filter(item => {
    const matchesCategory = (activeCategory === "all" || item.category === activeCategory);
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  renderGallery(filteredImages);
}

// 9. Event Listeners Setup
function setupEventListeners() {
  // Input event on Search
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    
    // Toggle clear search button visibility
    if (searchQuery.length > 0) {
      clearSearchBtn.style.display = "flex";
    } else {
      clearSearchBtn.style.display = "none";
    }
    
    filterGallery();
  });

  // Clear search text listener
  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.style.display = "none";
    searchInput.focus();
    filterGallery();
  });

  // Filter Buttons Click Delegation
  filterTabs.addEventListener("click", (e) => {
    const clickedBtn = e.target.closest(".filter-btn");
    if (!clickedBtn) return;

    // Reset old active tab
    const currentActive = filterTabs.querySelector(".filter-btn.active");
    if (currentActive) {
      currentActive.classList.remove("active");
      currentActive.setAttribute("aria-selected", "false");
    }

    // Set new active tab
    clickedBtn.classList.add("active");
    clickedBtn.setAttribute("aria-selected", "true");
    
    activeCategory = clickedBtn.getAttribute("data-category");
    filterGallery();
  });

  // Lightbox controllers
  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => navigateLightbox(-1));
  lightboxNext.addEventListener("click", () => navigateLightbox(1));

  // Dismiss on clicking background overlay
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Keyboard controls
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;

    switch (e.key) {
      case "ArrowLeft":
        e.preventDefault();
        navigateLightbox(-1);
        break;
      case "ArrowRight":
        e.preventDefault();
        navigateLightbox(1);
        break;
      case "Escape":
        e.preventDefault();
        closeLightbox();
        break;
    }
  });
}

// 10. Lightbox Core Logic
function openLightbox(index) {
  if (filteredImages.length === 0) return;
  
  currentLightboxIndex = index;
  const targetImage = filteredImages[index];

  // Configure target file metadata details
  lightboxImg.src = targetImage.src;
  lightboxImg.alt = targetImage.title;
  lightboxTag.textContent = targetImage.category;
  lightboxTitle.textContent = targetImage.title;
  lightboxDesc.textContent = targetImage.description;

  // Make modal visible
  lightbox.classList.add("active");
  lightbox.setAttribute("aria-hidden", "false");
  
  // Set focus context inside lightbox for screenreaders
  lightboxClose.focus();
  
  // Add body scroll-lock to prevent layout shifting
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("active");
  lightbox.setAttribute("aria-hidden", "true");
  
  // Release scroll-lock
  document.body.style.overflow = "";
  
  // Return focus back to original active card
  const activeCard = document.getElementById(`card-${filteredImages[currentLightboxIndex]?.id}`);
  if (activeCard) {
    activeCard.focus();
  }
}

// 11. Lightbox Navigation Loop with Premium Slide Transitions
function navigateLightbox(direction) {
  if (filteredImages.length <= 1 || isSwitchingImage) return;

  isSwitchingImage = true;

  // Add switching styling (initiates opacity fade out & scale zoom animation)
  lightboxImg.classList.add("switching");

  // Wait for transition duration (150ms match)
  setTimeout(() => {
    // Calculate looped index
    currentLightboxIndex = (currentLightboxIndex + direction + filteredImages.length) % filteredImages.length;
    const targetImage = filteredImages[currentLightboxIndex];

    // Load new details
    lightboxImg.src = targetImage.src;
    lightboxImg.alt = targetImage.title;
    lightboxTag.textContent = targetImage.category;
    lightboxTitle.textContent = targetImage.title;
    lightboxDesc.textContent = targetImage.description;

    // Once the new source loaded, fade it back in smoothly
    const onImgLoad = () => {
      lightboxImg.classList.remove("switching");
      isSwitchingImage = false;
      lightboxImg.removeEventListener("load", onImgLoad);
    };

    if (lightboxImg.complete) {
      lightboxImg.classList.remove("switching");
      isSwitchingImage = false;
    } else {
      lightboxImg.addEventListener("load", onImgLoad);
    }
  }, 180);
}
