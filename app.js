const API_KEY = ''; // Replace this with your actual key
const BASE_URL = 'https://www.omdbapi.com/';

const searchInput = document.getElementById('search-input');
const resultsContainer = document.getElementById('results-container');
const loadingIndicator = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// 1. Debounce Function (Optimization)
// This prevents the API from being hit on every single keystroke.
// It waits until the user stops typing for 500ms.
function debounce(func, delay) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(null, args);
        }, delay);
    };
}

// 2. Fetch Data Function
async function fetchMovies(query) {
    if (!query) {
        resultsContainer.innerHTML = '<div class="empty-state">Start typing to search...</div>';
        return;
    }

    // UI Reset
    showLoading(true);
    errorMessage.classList.add('hidden');
    resultsContainer.innerHTML = '';

    try {
        const response = await fetch(`${BASE_URL}?s=${query}&apikey=${API_KEY}`);
        const data = await response.json();

        if (data.Response === "True") {
            displayMovies(data.Search);
        } else {
            // Handle API errors (e.g., "Movie not found!")
            showError(data.Error);
        }
    } catch (error) {
        console.error("Network Error:", error);
        showError("Something went wrong. Please check your internet connection.");
    } finally {
        showLoading(false);
    }
}

// 3. Render Data to DOM
function displayMovies(movies) {
    // If API returns success but empty array (rare edge case)
    if (!movies || movies.length === 0) {
        showError("No results found.");
        return;
    }

    movies.forEach(movie => {
        const card = document.createElement('div');
        card.classList.add('movie-card');

        // Handle missing images
        const posterUrl = movie.Poster !== 'N/A' 
            ? movie.Poster 
            : 'https://via.placeholder.com/300x450?text=No+Image';

        card.innerHTML = `
            <img src="${posterUrl}" alt="${movie.Title}" class="movie-poster">
            <div class="movie-info">
                <h3 class="movie-title">${movie.Title}</h3>
                <div class="movie-year">
                    <span>${movie.Year}</span> • <span>${movie.Type}</span>
                </div>
            </div>
        `;
        
        resultsContainer.appendChild(card);
    });
}

// 4. Utility Functions
function showLoading(isLoading) {
    if (isLoading) {
        loadingIndicator.classList.remove('hidden');
    } else {
        loadingIndicator.classList.add('hidden');
    }
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

// 5. Event Listeners
// Apply debounce to the input event
searchInput.addEventListener('input', debounce((e) => {
    const searchTerm = e.target.value.trim();
    if (searchTerm.length > 2) { // Only search if > 2 characters
        fetchMovies(searchTerm);
    } else if (searchTerm.length === 0) {
        resultsContainer.innerHTML = '<div class="empty-state">Start typing to search...</div>';
        errorMessage.classList.add('hidden');
    }
}, 500)); // 500ms delay