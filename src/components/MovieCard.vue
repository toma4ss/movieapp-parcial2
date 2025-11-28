<template>
  <div class="movie-card" @click="goToDetails">
    <div class="movie-poster">
      <img 
        :src="posterUrl" 
        :alt="movie.title"
        @error="handleImageError"
      />
      <div class="movie-overlay">
        <button 
          @click.stop="toggleFavorite"
          class="favorite-btn"
          :class="{ active: isFav }"
          :aria-label="isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'"
        >
          {{ isFav ? '❤️' : '🤍' }}
        </button>
      </div>
    </div>
    
    <div class="movie-info">
      <h3 class="movie-title">{{ movie.title }}</h3>
      <div class="movie-meta">
        <span class="movie-year">{{ releaseYear }}</span>
        <span class="movie-rating">
          ⭐ {{ formattedRating }}
        </span>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { imageService } from '../services/api'
import favoritesService from '../services/favorites'

export default {
  name: 'MovieCard',
  props: {
    movie: {
      type: Object,
      required: true
    }
  },
  setup(props) {
    const router = useRouter()
    const isFav = ref(favoritesService.isFavorite(props.movie.id))
    const imageError = ref(false)

    const posterUrl = computed(() => {
      if (imageError.value) {
        return 'https://via.placeholder.com/500x750/1a1a1a/ffffff?text=Sin+Imagen'
      }
      return imageService.getPosterUrl(props.movie.poster_path)
    })

    const releaseYear = computed(() => {
      if (!props.movie.release_date) return 'N/A'
      return new Date(props.movie.release_date).getFullYear()
    })

    const formattedRating = computed(() => {
      if (!props.movie.vote_average) return 'N/A'
      return props.movie.vote_average.toFixed(1)
    })

    const goToDetails = () => {
      router.push(`/movie/${props.movie.id}`)
    }

    const toggleFavorite = () => {
      if (isFav.value) {
        favoritesService.removeFavorite(props.movie.id)
        isFav.value = false
      } else {
        favoritesService.addFavorite(props.movie)
        isFav.value = true
      }
    }

    const handleImageError = () => {
      imageError.value = true
    }

    return {
      posterUrl,
      releaseYear,
      formattedRating,
      isFav,
      goToDetails,
      toggleFavorite,
      handleImageError
    }
  }
}
</script>

<style scoped>
.movie-card {
  background-color: var(--card-bg);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.movie-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 10px 30px rgba(229, 9, 20, 0.3);
}

.movie-poster {
  position: relative;
  width: 100%;
  padding-top: 150%;
  overflow: hidden;
  background-color: var(--secondary);
}

.movie-poster img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.movie-card:hover .movie-poster img {
  transform: scale(1.05);
}

.movie-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.9) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 0.75rem;
}

.movie-card:hover .movie-overlay {
  opacity: 1;
}

.favorite-btn {
  background-color: rgba(26, 26, 26, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 50%;
  width: 45px;
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  transition: all 0.3s ease;
}

.favorite-btn:hover {
  transform: scale(1.15);
  background-color: var(--card-bg);
}

.favorite-btn.active {
  animation: heartbeat 0.3s ease;
}

@keyframes heartbeat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.movie-info {
  padding: 1rem;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.movie-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
}

.movie-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: var(--text-secondary);
  margin-top: auto;
}

.movie-rating {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #ffd700;
  font-weight: 600;
}

@media (min-width: 768px) {
  .movie-title {
    font-size: 1.1rem;
  }
}
</style>