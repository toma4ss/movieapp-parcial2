<template>
  <div class="favorites">
    <div class="container">
      <header class="page-header">
        <h1>❤️ Mis Favoritos</h1>
        <p class="subtitle">
          {{ favorites.length }} {{ favorites.length === 1 ? 'película' : 'películas' }} guardadas
        </p>
      </header>

      <div v-if="favorites.length === 0" class="empty-state">
        <span class="empty-icon">💔</span>
        <h2>No tienes películas favoritas</h2>
        <p>Explora películas y agrégalas a tus favoritos</p>
        <router-link to="/" class="explore-btn">
          Explorar películas
        </router-link>
      </div>

      <div v-else>
        <div class="actions-bar">
          <button @click="confirmClearAll" class="clear-all-btn">
            🗑️ Limpiar todos
          </button>
        </div>

        <MovieGrid :movies="favorites" />
      </div>
    </div>

    <!-- Modal de confirmación -->
    <div v-if="showConfirmModal" class="modal-overlay" @click="closeModal">
      <div class="modal" @click.stop>
        <h3>¿Eliminar todos los favoritos?</h3>
        <p>Esta acción no se puede deshacer</p>
        <div class="modal-actions">
          <button @click="closeModal" class="cancel-btn">
            Cancelar
          </button>
          <button @click="clearAllFavorites" class="confirm-btn">
            Eliminar todos
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import MovieGrid from '../components/MovieGrid.vue'
import favoritesService from '../services/favorites'

export default {
  name: 'Favorites',
  components: {
    MovieGrid
  },
  setup() {
    const favorites = ref([])
    const showConfirmModal = ref(false)

    const loadFavorites = () => {
      favorites.value = favoritesService.getFavorites()
    }

    const confirmClearAll = () => {
      showConfirmModal.value = true
    }

    const closeModal = () => {
      showConfirmModal.value = false
    }

    const clearAllFavorites = () => {
      favoritesService.clearFavorites()
      loadFavorites()
      closeModal()
    }

    onMounted(() => {
      loadFavorites()
      // Actualizar favoritos periódicamente por si se modifican en otra vista
      const interval = setInterval(loadFavorites, 1000)
      
      return () => clearInterval(interval)
    })

    return {
      favorites,
      showConfirmModal,
      confirmClearAll,
      closeModal,
      clearAllFavorites
    }
  }
}
</script>

<style scoped>
.favorites {
  padding: 2rem 0;
  min-height: calc(100vh - 70px);
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 1rem;
}

.empty-state {
  text-align: center;
  padding: 4rem 1rem;
  background-color: var(--card-bg);
  border-radius: 20px;
  margin: 2rem 0;
}

.empty-icon {
  font-size: 5rem;
  display: block;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-state h2 {
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: var(--text-secondary);
  margin-bottom: 2rem;
}

.explore-btn {
  display: inline-block;
  background-color: var(--primary);
  color: var(--text);
  padding: 1rem 2rem;
  border-radius: 30px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.explore-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(229, 9, 20, 0.4);
}

.actions-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 2rem;
}

.clear-all-btn {
  background-color: var(--card-bg);
  color: var(--text);
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  border: 2px solid var(--primary);
}

.clear-all-btn:hover {
  background-color: var(--primary);
  transform: translateY(-2px);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.modal {
  background-color: var(--card-bg);
  padding: 2rem;
  border-radius: 20px;
  max-width: 400px;
  width: 100%;
  text-align: center;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal h3 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.modal p {
  color: var(--text-secondary);
  margin-bottom: 2rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.cancel-btn {
  background-color: var(--hover);
  color: var(--text);
}

.cancel-btn:hover {
  background-color: var(--secondary);
}

.confirm-btn {
  background-color: var(--primary);
  color: var(--text);
}

.confirm-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(229, 9, 20, 0.4);
}

@media (min-width: 768px) {
  .page-header h1 {
    font-size: 3rem;
  }

  .subtitle {
    font-size: 1.2rem;
  }
}
</style>