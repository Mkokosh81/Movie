const API_KEY = '8c8038f0';
const BASE_URL = 'https://www.omdbapi.com/';

async function fetchMoviesByName(query) {
    try {
        const response = await fetch(`${BASE_URL}?s=${query}&apikey=${API_KEY}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error (Search):', error);
        return { Response: "False", Error: "Connection failed" };
    }
}

async function fetchMovieDetails(movieId) {
    try {

        const response = await fetch(`${BASE_URL}?i=${movieId}&plot=full&apikey=${API_KEY}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error (Details):', error);
        return null;
    }
}