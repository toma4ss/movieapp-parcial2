const FAVORITES_KEY = 'movieAppFavorites'

export const favoritesService = {
  // Obtener todas las películas favoritas
  getFavorites: () => {
    try {
      const favorites = localStorage.getItem(FAVORITES_KEY)
      return favorites ? JSON.parse(favorites) : []
    } catch (error) {
      console.error('Error al obtener favoritos:', error)
      return []
    }
  },

  // Agregar película a favoritos
  addFavorite: (movie) => {
    try {
      const favorites = favoritesService.getFavorites()
      const exists = favorites.some(fav => fav.id === movie.id)
      
      if (!exists) {
        const newFavorites = [...favorites, movie]
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites))
        return true
      }
      return false
    } catch (error) {
      console.error('Error al agregar favorito:', error)
      return false
    }
  },

  // Eliminar película de favoritos
  removeFavorite: (movieId) => {
    try {
      const favorites = favoritesService.getFavorites()
      const newFavorites = favorites.filter(fav => fav.id !== movieId)
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites))
      return true
    } catch (error) {
      console.error('Error al eliminar favorito:', error)
      return false
    }
  },

  // Verificar si una película está en favoritos
  isFavorite: (movieId) => {
    const favorites = favoritesService.getFavorites()
    return favorites.some(fav => fav.id === movieId)
  },

  // Limpiar todos los favoritos
  clearFavorites: () => {
    try {
      localStorage.removeItem(FAVORITES_KEY)
      return true
    } catch (error) {
      console.error('Error al limpiar favoritos:', error)
      return false
    }
  }
}

export default favoritesService