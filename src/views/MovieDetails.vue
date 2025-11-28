<template>
  <div class="movie-details">
    <div v-if="loading" class="loading-container">
      <div class="loading"></div>
      <p>Cargando detalles...</p>
    </div>

    <div v-else-if="error" class="error-container">
      <div class="container">
        <div class="error-message">
          <span>⚠️</span>
          <p>{{ error }}</p>
          <button @click="goBack" class="back-btn">Volver</button>
        </div>
      </div>
    </div>

    <div v-else-if="movie" class="movie-content">
      <div 
        class="backdrop" 
        :style="{ backgroundImage: `url(${backdropUrl})` }"
      >
        <div class="backdrop-overlay"></div>
      </div>

      <div class="container">
        <button @click="goBack" class="back-button">
          ← Volver
        </button>

        <div class="details-grid">
          <div class="poster-section">
            <img 
              :src="posterUrl" 
              :alt="movie.title"
              class="poster"
            />
            <button 
              @click="toggleFavorite"
              class="favorite-button"
              :class="{ active: isFavorite }"
            >
              <span class="icon">{{ isFavorite ? '❤️' : '🤍' }}</span>
              <span class="text">
                {{ isFavorite ? 'En favoritos' : 'Agregar a favoritos' }}
              </span>
            </button>
          </div>

          <div class="info-section">
            <h1 class="title">{{ movie.title }}</h1>
            
            <div class="tagline" v-if="movie.tagline">
              "{{ movie.tagline }}"
            </div>

            <div class="meta-info">
              <span class="rating">
                ⭐ {{ movie.vote_average.toFixed(1) }}
                <small>({{ movie.vote_count }} votos)</small>
              </span>
              <span class="year">📅 {{ releaseYear }}</span>
              <span class="runtime" v-if="movie.runtime">
                ⏱️ {{ formatRuntime(movie.runtime) }}
              </span>
            </div>

            <div class="genres" v-if="movie.genres && movie.genres.length">
              <span 
                v-for="genre in movie.genres" 
                :key="genre.id"
                class="genre-tag"
              >
                {{ genre.name }}
              </span>
            </div>

            <div class="overview-section">
              <h2>Sinopsis</h2>
              <p class="overview">{{ movie.overview || 'No disponible' }}</p>
            </div>

            <div class="additional-info">
              <div class="info-item" v-if="movie.budget > 0">
                <strong>Presupuesto:</strong>
                <span>${{ formatMoney(movie.budget) }}</span>
              </div>
              <div class="info-item" v-if="movie.revenue > 0">
                <strong>Recaudación:</strong>
                <span>${{ formatMoney(movie.revenue) }}</span>
              </div>
              <div class="info-item" v-if="movie.status">
                <strong>Estado:</strong>
                <span>{{ translateStatus(movie.status) }}</span>
              </div>
              <div class="info-item" v-if="movie.original_language">
                <strong>Idioma original:</strong>
                <span>{{ movie.original_language.toUpperCase() }}</span>
              </div>
            </div>

            <div class="cast-section" v-if="cast.length">
              <h2>Reparto principal</h2>
              <div class="cast-grid">
                <div 
                  v-for="person in cast.slice(0, 6)" 
                  :key="person.id"
                  class="cast-card"
                >
                  <img 
                    :src="getProfileUrl(person.profile_path)" 
                    :alt="person.name"
                    class="cast-photo"
                  />
                  <div class="cast-info">
                    <p class="cast-name">{{ person.name }}</p>
                    <p class="cast-character">{{ person.character }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { movieService, imageService } from '../services/api'
import favoritesService from '../services/favorites'

export default {
  name: 'MovieDetails',
  setup() {
    const route = useRoute()
    const router = useRouter()
    
    const movie = ref(null)
    const cast = ref([])
    const loading = ref(true)
    const error = ref(null)
    const isFavorite = ref(false)

    const movieId = computed(() => route.params.id)

    const posterUrl = computed(() => {
      return imageService.getPosterUrl(movie.value?.poster_path)
    })

    const backdropUrl = computed(() => {
      return imageService.getBackdropUrl(movie.value?.backdrop_path)
    })

    const releaseYear = computed(() => {
      if (!movie.value?.release_date) return 'N/A'
      return new Date(movie.value.release_date).getFullYear()
    })

    const formatRuntime = (minutes) => {
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      return `${hours}h ${mins}min`
    }

    const formatMoney = (amount) => {
      return new Intl.NumberFormat('es-ES').format(amount)
    }

    const translateStatus = (status) => {
      const translations = {
        'Released': 'Estrenada',
        'Post Production': 'Post-producción',
        'In Production': 'En producción',
        'Planned': 'Planificada',
        'Rumored': 'Rumoreada',
        'Canceled': 'Cancelada'
      }
      return translations[status] || status
    }

    const getProfileUrl = (path) => {
      return imageService.getProfileUrl(path)
    }

    const loadMovieDetails = async () => {
      try {
        loading.value = true
        error.value = null
        
        const data = await movieService.getMovieDetails(movieId.value)
        movie.value = data
        
        if (data.credits && data.credits.cast) {
          cast.value = data.credits.cast
        }

        isFavorite.value = favoritesService.isFavorite(parseInt(movieId.value))
      } catch (err) {
        error.value = 'Error al cargar los detalles de la película'
        console.error('Error:', err)
      } finally {
        loading.value = false
      }
    }

    const toggleFavorite = () => {
      if (isFavorite.value) {
        favoritesService.removeFavorite(movie.value.id)
        isFavorite.value = false
      } else {
        favoritesService.addFavorite({
          id: movie.value.id,
          title: movie.value.title,
          poster_path: movie.value.poster_path,
          release_date: movie.value.release_date,
          vote_average: movie.value.vote_average
        })
        isFavorite.value = true
      }
    }

    const goBack = () => {
      router.back()
    }

    onMounted(() => {
      loadMovieDetails()
    })

    return {
      movie,
      cast,
      loading,
      error,
      isFavorite,
      posterUrl,
      backdropUrl,
      releaseYear,
      formatRuntime,
      formatMoney,
      translateStatus,
      getProfileUrl,
      toggleFavorite,
      goBack
    }
  }
}
</script>

<style scoped>
.movie-details {
  min-height: calc(100vh - 70px);
  position: relative;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
  gap: 1rem;
}

.error-container {
  padding: 2rem 0;
}

.error-message {
  text-align: center;
  padding: 3rem 1rem;
  background-color: var(--card-bg);
  border-radius: 15px;
}

.error-message span {
  font-size: 3rem;
  display: block;
  margin-bottom: 1rem;
}

.backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 100vh;
  background-size: cover;
  background-position: center;
  z-index: -1;
}

.backdrop-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, 
    rgba(0,0,0,0.6) 0%, 
    rgba(0,0,0,0.9) 50%,
    var(--background) 100%
  );
}

.movie-content {
  position: relative;
  padding: 2rem 0;
}

.back-button {
  background-color: rgba(26, 26, 26, 0.8);
  backdrop-filter: blur(10px);
  color: var(--text);
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  font-size: 1rem;
  margin-bottom: 2rem;
  transition: all 0.3s ease;
}

.back-button:hover {
  background-color: var(--primary);
  transform: translateX(-5px);
}

.details-grid {
  display: grid;
  gap: 2rem;
}

.poster-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.poster {
  width: 100%;
  max-width: 400px;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  margin: 0 auto;
}

.favorite-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  background-color: var(--card-bg);
  color: var(--text);
  padding: 1rem 2rem;
  border-radius: 30px;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  max-width: 400px;
  margin: 0 auto;
  width: 100%;
}

.favorite-button:hover {
  background-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(229, 9, 20, 0.4);
}

.favorite-button.active {
  background-color: var(--primary);
}

.favorite-button .icon {
  font-size: 1.5rem;
}

.info-section {
  background-color: rgba(26, 26, 26, 0.8);
  backdrop-filter: blur(20px);
  padding: 2rem;
  border-radius: 20px;
}

.title {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  line-height: 1.2;
}

.tagline {
  font-style: italic;
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
  font-size: 1.1rem;
}

.meta-info {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  font-size: 1rem;
}

.rating {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #ffd700;
  font-weight: 600;
}

.rating small {
  color: var(--text-secondary);
  font-weight: normal;
}

.genres {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 2rem;
}

.genre-tag {
  background-color: var(--hover);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  border: 1px solid var(--primary);
}

.overview-section {
  margin-bottom: 2rem;
}

.overview-section h2 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.overview {
  line-height: 1.8;
  color: var(--text-secondary);
  font-size: 1.05rem;
}

.additional-info {
  display: grid;
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background-color: var(--secondary);
  border-radius: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--hover);
}

.info-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.info-item strong {
  color: var(--text-secondary);
}

.cast-section h2 {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
}

.cast-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1.5rem;
}

.cast-card {
  text-align: center;
}

.cast-photo {
  width: 100%;
  aspect-ratio: 2/3;
  object-fit: cover;
  border-radius: 10px;
  margin-bottom: 0.75rem;
  background-color: var(--secondary);
}

.cast-name {
  font-weight: 600;
  margin-bottom: 0.25rem;
  font-size: 0.95rem;
}

.cast-character {
  color: var(--text-secondary);
  font-size: 0.85rem;
}

@media (min-width: 768px) {
  .details-grid {
    grid-template-columns: 350px 1fr;
    gap: 3rem;
  }

  .title {
    font-size: 3rem;
  }

  .cast-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}

@media (min-width: 1024px) {
  .details-grid {
    grid-template-columns: 400px 1fr;
  }
}
</style>