import axios from 'axios'

// Token de TMDB
const ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1NDllZTRmZmYzMGQ2Y2U2M2M5NGIzZTZmN2U0OWUzNCIsIm5iZiI6MTc2NDI5OTk2NS4zMywic3ViIjoiNjkyOTE0YmQzNTE0YTAyY2ZkZWFhODRiIiwic2NvcGVzIjpbImFwaV9yZWFkIl0sInZlcnNpb24iOjF9.YLrbwUKkSqLD4ubyMoZY2QLizXOHh0fRi4jeO1CDcps'

const API_BASE_URL = 'https://api.themoviedb.org/3'
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Authorization': `Bearer ${ACCESS_TOKEN}`,
    'Content-Type': 'application/json'
  }
})

export const movieService = {
  // Obtener películas populares
  getPopularMovies: async (page = 1) => {
    const response = await api.get('/movie/popular', {
      params: { 
        language: 'es-ES',
        page 
      }
    })
    return response.data
  },

  // Buscar películas por título
  searchMovies: async (query, page = 1) => {
    const response = await api.get('/search/movie', {
      params: { 
        query,
        language: 'es-ES',
        page 
      }
    })
    return response.data
  },

  // Obtener detalles de una película
  getMovieDetails: async (movieId) => {
    const response = await api.get(`/movie/${movieId}`, {
      params: { 
        language: 'es-ES',
        append_to_response: 'credits,videos' 
      }
    })
    return response.data
  },

  // Obtener géneros
  getGenres: async () => {
    const response = await api.get('/genre/movie/list', {
      params: { language: 'es-ES' }
    })
    return response.data.genres
  },

  // Descubrir películas con filtros
  discoverMovies: async (filters = {}, page = 1) => {
    const response = await api.get('/discover/movie', {
      params: { 
        language: 'es-ES',
        page,
        sort_by: 'popularity.desc',
        ...filters
      }
    })
    return response.data
  },

  // Obtener certificaciones (clasificación por edades)
  getCertifications: async () => {
    const response = await api.get('/certification/movie/list')
    return response.data.certifications
  }
}

// Funciones auxiliares para imágenes
export const imageService = {
  getPosterUrl: (path, size = 'w500') => {
    if (!path) return '/placeholder-movie.jpg'
    return `${IMAGE_BASE_URL}/${size}${path}`
  },
  
  getBackdropUrl: (path, size = 'w1280') => {
    if (!path) return '/placeholder-backdrop.jpg'
    return `${IMAGE_BASE_URL}/${size}${path}`
  },

  getProfileUrl: (path, size = 'w185') => {
    if (!path) return '/placeholder-profile.jpg'
    return `${IMAGE_BASE_URL}/${size}${path}`
  }
}

export default api