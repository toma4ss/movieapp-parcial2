<template>
  <div class="home">
    <div class="container">
      <header class="page-header">
        <h1>{{ pageTitle }}</h1>
        <p class="subtitle">{{ subtitle }}</p>
      </header>

      <SearchBar @search="handleSearch" @clear="clearSearch" />
      
      <FilterBar v-if="!isSearching" @filter="handleFilter" />

      <div v-if="loading" class="loading-container">
        <div class="loading"></div>
        <p>Cargando películas...</p>
      </div>

      <div v-else-if="error" class="error-message">
        <span>⚠️</span>
        <p>{{ error }}</p>
        <button @click="retryLoad" class="retry-btn">Reintentar</button>
      </div>

      <div v-else-if="movies.length === 0" class="empty-state">
        <span class="empty-icon">🎬</span>
        <h2>No se encontraron películas</h2>
        <p>Intenta con otros términos de búsqueda o filtros</p>
      </div>

      <div v-else>
        <MovieGrid :movies="movies" />
        
        <div v-if="hasMorePages" class="load-more-container">
          <button 
            @click="loadMore" 
            :disabled="loadingMore"
            class="load-more-btn"
          >
            {{ loadingMore ? 'Cargando...' : 'Cargar más películas' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import SearchBar from '../components/SearchBar.vue'
import FilterBar from '../components/FilterBar.vue'
import MovieGrid from '../components/MovieGrid.vue'
import { movieService } from '../services/api'

export default {
  name: 'Home',
  components: {
    SearchBar,
    FilterBar,
    MovieGrid
  },
  setup() {
    const movies = ref([])
    const loading = ref(true)
    const loadingMore = ref(false)
    const error = ref(null)
    const currentPage = ref(1)
    const totalPages = ref(1)
    const searchQuery = ref('')
    const currentFilters = ref({})
    const isSearching = ref(false)

    const pageTitle = computed(() => {
      if (isSearching.value) return 'Resultados de búsqueda'
      if (Object.keys(currentFilters.value).length > 0) return 'Películas filtradas'
      return 'Películas populares'
    })

    const subtitle = computed(() => {
      if (isSearching.value) return `Buscando: "${searchQuery.value}"`
      if (Object.keys(currentFilters.value).length > 0) return 'Usa los filtros para encontrar películas específicas'
      return 'Descubre las películas más populares del momento'
    })

    const hasMorePages = computed(() => currentPage.value < totalPages.value)

    const loadPopularMovies = async (page = 1) => {
      try {
        error.value = null
        if (page === 1) {
          loading.value = true
          movies.value = []
        } else {
          loadingMore.value = true
        }

        const data = await movieService.getPopularMovies(page)
        
        if (page === 1) {
          movies.value = data.results
        } else {
          movies.value = [...movies.value, ...data.results]
        }
        
        currentPage.value = data.page
        totalPages.value = data.total_pages
      } catch (err) {
        error.value = 'Error al cargar las películas. Por favor, verifica tu API token.'
        console.error('Error:', err)
      } finally {
        loading.value = false
        loadingMore.value = false
      }
    }

    const searchMovies = async (query, page = 1) => {
      if (!query.trim()) {
        clearSearch()
        return
      }

      try {
        error.value = null
        if (page === 1) {
          loading.value = true
          movies.value = []
        } else {
          loadingMore.value = true
        }

        const data = await movieService.searchMovies(query, page)
        
        if (page === 1) {
          movies.value = data.results
        } else {
          movies.value = [...movies.value, ...data.results]
        }
        
        currentPage.value = data.page
        totalPages.value = data.total_pages
        isSearching.value = true
      } catch (err) {
        error.value = 'Error al buscar películas'
        console.error('Error:', err)
      } finally {
        loading.value = false
        loadingMore.value = false
      }
    }

    const discoverMovies = async (filters, page = 1) => {
      try {
        error.value = null
        if (page === 1) {
          loading.value = true
          movies.value = []
        } else {
          loadingMore.value = true
        }

        const data = await movieService.discoverMovies(filters, page)
        
        if (page === 1) {
          movies.value = data.results
        } else {
          movies.value = [...movies.value, ...data.results]
        }
        
        currentPage.value = data.page
        totalPages.value = data.total_pages
      } catch (err) {
        error.value = 'Error al filtrar películas'
        console.error('Error:', err)
      } finally {
        loading.value = false
        loadingMore.value = false
      }
    }

    const handleSearch = (query) => {
      searchQuery.value = query
      currentPage.value = 1
      currentFilters.value = {}
      searchMovies(query)
    }

    const clearSearch = () => {
      searchQuery.value = ''
      currentPage.value = 1
      isSearching.value = false
      loadPopularMovies()
    }

    const handleFilter = (filters) => {
      currentFilters.value = filters
      currentPage.value = 1
      isSearching.value = false
      searchQuery.value = ''
      
      if (Object.keys(filters).length === 0) {
        loadPopularMovies()
      } else {
        discoverMovies(filters)
      }
    }

    const loadMore = () => {
      const nextPage = currentPage.value + 1
      
      if (isSearching.value) {
        searchMovies(searchQuery.value, nextPage)
      } else if (Object.keys(currentFilters.value).length > 0) {
        discoverMovies(currentFilters.value, nextPage)
      } else {
        loadPopularMovies(nextPage)
      }
    }

    const retryLoad = () => {
      loadPopularMovies()
    }

    onMounted(() => {
      loadPopularMovies()
    })

    return {
      movies,
      loading,
      loadingMore,
      error,
      pageTitle,
      subtitle,
      hasMorePages,
      isSearching,
      handleSearch,
      clearSearch,
      handleFilter,
      loadMore,
      retryLoad
    }
  }
}
</script>

<style scoped>
.home {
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
  background: linear-gradient(135deg, var(--primary), #ff6b6b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 1rem;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 0;
  gap: 1rem;
}

.error-message {
  text-align: center;
  padding: 3rem 1rem;
  background-color: var(--card-bg);
  border-radius: 15px;
  margin: 2rem 0;
}

.error-message span {
  font-size: 3rem;
  display: block;
  margin-bottom: 1rem;
}

.error-message p {
  color: var(--text-secondary);
  margin-bottom: 1.5rem;
}

.retry-btn {
  background-color: var(--primary);
  color: var(--text);
  padding: 0.75rem 2rem;
  border-radius: 25px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(229, 9, 20, 0.4);
}

.empty-state {
  text-align: center;
  padding: 4rem 1rem;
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
}

.load-more-container {
  text-align: center;
  padding: 2rem 0;
}

.load-more-btn {
  background-color: var(--card-bg);
  color: var(--text);
  padding: 1rem 3rem;
  border-radius: 30px;
  font-size: 1rem;
  transition: all 0.3s ease;
  border: 2px solid var(--primary);
}

.load-more-btn:hover:not(:disabled) {
  background-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(229, 9, 20, 0.4);
}

.load-more-btn:disabled {
  border-color: var(--text-secondary);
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