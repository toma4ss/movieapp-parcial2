<template>
  <div class="filter-bar">
    <button @click="toggleFilters" class="filter-toggle">
      <span>⚙️</span>
      Filtros
      <span class="arrow" :class="{ open: showFilters }">▼</span>
    </button>

    <div v-if="showFilters" class="filters-content">
      <div class="filter-group">
        <label for="genre-select">Género:</label>
        <select 
          id="genre-select"
          v-model="selectedGenre" 
          @change="applyFilters"
          class="filter-select"
        >
          <option value="">Todos los géneros</option>
          <option v-for="genre in genres" :key="genre.id" :value="genre.id">
            {{ genre.name }}
          </option>
        </select>
      </div>

      <div class="filter-group">
        <label for="year-select">Año:</label>
        <select 
          id="year-select"
          v-model="selectedYear" 
          @change="applyFilters"
          class="filter-select"
        >
          <option value="">Todos los años</option>
          <option v-for="year in years" :key="year" :value="year">
            {{ year }}
          </option>
        </select>
      </div>

      <div class="filter-group">
        <label for="rating-select">Calificación mínima:</label>
        <select 
          id="rating-select"
          v-model="selectedRating" 
          @change="applyFilters"
          class="filter-select"
        >
          <option value="">Cualquiera</option>
          <option value="7">7+ ⭐</option>
          <option value="8">8+ ⭐⭐</option>
          <option value="9">9+ ⭐⭐⭐</option>
        </select>
      </div>

      <button @click="clearFilters" class="clear-filters-btn">
        Limpiar filtros
      </button>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { movieService } from '../services/api'

export default {
  name: 'FilterBar',
  emits: ['filter'],
  setup(props, { emit }) {
    const showFilters = ref(false)
    const genres = ref([])
    const selectedGenre = ref('')
    const selectedYear = ref('')
    const selectedRating = ref('')

    const currentYear = new Date().getFullYear()
    const years = ref(
      Array.from({ length: 30 }, (_, i) => currentYear - i)
    )

    const toggleFilters = () => {
      showFilters.value = !showFilters.value
    }

    const applyFilters = () => {
      const filters = {}
      
      if (selectedGenre.value) {
        filters.with_genres = selectedGenre.value
      }
      
      if (selectedYear.value) {
        filters.primary_release_year = selectedYear.value
      }
      
      if (selectedRating.value) {
        filters['vote_average.gte'] = selectedRating.value
        filters['vote_count.gte'] = 100
      }

      emit('filter', filters)
    }

    const clearFilters = () => {
      selectedGenre.value = ''
      selectedYear.value = ''
      selectedRating.value = ''
      emit('filter', {})
    }

    const loadGenres = async () => {
      try {
        genres.value = await movieService.getGenres()
      } catch (error) {
        console.error('Error al cargar géneros:', error)
      }
    }

    onMounted(() => {
      loadGenres()
    })

    return {
      showFilters,
      genres,
      selectedGenre,
      selectedYear,
      selectedRating,
      years,
      toggleFilters,
      applyFilters,
      clearFilters
    }
  }
}
</script>

<style scoped>
.filter-bar {
  width: 100%;
  margin-bottom: 2rem;
}

.filter-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: var(--card-bg);
  color: var(--text);
  padding: 0.75rem 1.5rem;
  border-radius: 25px;
  font-size: 1rem;
  transition: all 0.3s ease;
  width: 100%;
  justify-content: center;
}

.filter-toggle:hover {
  background-color: var(--hover);
  transform: translateY(-2px);
}

.arrow {
  transition: transform 0.3s ease;
  font-size: 0.8rem;
}

.arrow.open {
  transform: rotate(180deg);
}

.filters-content {
  margin-top: 1rem;
  padding: 1.5rem;
  background-color: var(--card-bg);
  border-radius: 15px;
  display: grid;
  gap: 1rem;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
}

.filter-select {
  padding: 0.75rem;
  background-color: var(--secondary);
  color: var(--text);
  border: 2px solid var(--hover);
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-select:focus {
  outline: none;
  border-color: var(--primary);
}

.filter-select:hover {
  border-color: var(--primary);
}

.clear-filters-btn {
  padding: 0.75rem;
  background-color: var(--hover);
  color: var(--text);
  border-radius: 8px;
  font-size: 1rem;
  margin-top: 0.5rem;
  transition: all 0.3s ease;
}

.clear-filters-btn:hover {
  background-color: var(--primary);
  transform: translateY(-2px);
}

@media (min-width: 768px) {
  .filter-toggle {
    width: auto;
    margin: 0 auto;
  }

  .filters-content {
    grid-template-columns: repeat(3, 1fr);
    max-width: 900px;
    margin: 1rem auto 0;
  }

  .clear-filters-btn {
    grid-column: 1 / -1;
  }
}
</style>