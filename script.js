const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const moviesGrid = document.getElementById('moviesGrid');
const messageContainer = document.getElementById('messageContainer');
const welcomeScreen = document.getElementById('welcomeScreen');
const suggestionsList = document.getElementById('suggestionsList');
const clearBtn = document.getElementById('clearBtn');

const modal = document.getElementById('movieModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalBody = document.getElementById('modalBody');

let debounceTimer;

searchBtn.addEventListener('click', () => executeFullSearch(searchInput.value));
clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    suggestionsList.classList.add('hidden');
    moviesGrid.innerHTML = '';
    messageContainer.classList.add('hidden');
    welcomeScreen.classList.remove('hidden');
    searchInput.focus();
});
searchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        suggestionsList.classList.add('hidden');
        executeFullSearch(searchInput.value);
    }
});
searchInput.addEventListener('input', (event) => {
    const query = event.target.value.trim();
    if (query.length > 0) {
        clearBtn.classList.remove('hidden');
    } else {
        clearBtn.classList.add('hidden');
    }
    clearTimeout(debounceTimer);
    if (query.length < 3) {
        suggestionsList.classList.add('hidden');
        return;
    }
    debounceTimer = setTimeout(() => fetchAndRenderSuggestions(query), 500);
});
closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});
async function fetchAndRenderSuggestions(query) {
    const data = await fetchMoviesByName(query);

    if (data.Response === 'True') {
        renderSuggestions(data.Search.slice(0, 5));
    } else {
        suggestionsList.classList.add('hidden');
    }
}
async function executeFullSearch(query) {
    const searchTerm = query.trim();
    if (!searchTerm) return;

    welcomeScreen.classList.add('hidden');
    moviesGrid.innerHTML = '';
    suggestionsList.classList.add('hidden');
    showMessage('Searching the vault... 🎬');

    const data = await fetchMoviesByName(searchTerm);

    if (data.Response === 'True') {
        messageContainer.classList.add('hidden');
        renderMoviesGrid(data.Search);
    } else {
        showMessage(`Oops! ${data.Error} Try another title.`);
    }
}
function renderSuggestions(movies) {
    suggestionsList.innerHTML = '';
    movies.forEach(movie => {
        const li = document.createElement('li');
        li.classList.add('suggestion-item');
        li.innerHTML = `
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/45x65?text=NA'}" alt="Poster">
            <div class="suggestion-info">
                <h4>${movie.Title}</h4><span>${movie.Year}</span>
            </div>
        `;
        li.addEventListener('click', () => {
            searchInput.value = movie.Title;
            suggestionsList.classList.add('hidden');
            executeFullSearch(movie.Title);
        });
        suggestionsList.appendChild(li);
    });
    suggestionsList.classList.remove('hidden');
}
function renderMoviesGrid(movies) {
    moviesGrid.innerHTML = '';
    movies.forEach(movie => {
        const card = document.createElement('div');
        card.classList.add('movie-card');
        card.innerHTML = `
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'}" alt="${movie.Title}">
            <div class="movie-info">
                <h3>${movie.Title}</h3><span>${movie.Year}</span>
            </div>
        `;

        card.addEventListener('click', () => openMovieDetails(movie.imdbID));

        moviesGrid.appendChild(card);
    });
}
async function openMovieDetails(id) {
    modal.classList.remove('hidden');
    modalBody.innerHTML = '<div style="text-align:center; width:100%; font-size:1.5rem; color:var(--accent);">Loading details... ⏳</div>';

    const movie = await fetchMovieDetails(id);

    if (movie) {
        modalBody.innerHTML = `
            <img src="${movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450'}" class="modal-poster" alt="Poster">
            <div class="modal-info">
                <h2>${movie.Title}</h2>
                <div class="meta">
                    <span class="rating"><i class="fas fa-star"></i> ${movie.imdbRating}</span>
                    <span>${movie.Year}</span>
                    <span>${movie.Runtime}</span>
                    <span>${movie.Genre}</span>
                </div>
                <p><strong>Plot:</strong> ${movie.Plot}</p>
                <p><strong>Director:</strong> ${movie.Director}</p>
                <p><strong>Actors:</strong> ${movie.Actors}</p>
                <p><strong>Awards:</strong> ${movie.Awards}</p>
            </div>
        `;
    } else {
        modalBody.innerHTML = '<p>Sorry, details not found.</p>';
    }
}
function closeModal() {
    modal.classList.add('hidden');
}
function showMessage(text) {
    moviesGrid.innerHTML = '';
    messageContainer.innerHTML = `<p>${text}</p>`;
    messageContainer.classList.remove('hidden');
}