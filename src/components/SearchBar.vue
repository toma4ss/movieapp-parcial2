<template>
  <div class="search-bar">
    <div class="search-input-wrapper">
      <span class="search-icon">🔍</span>
      <input
        type="text"
        v-model="searchQuery"
        @input="handleSearch"
        placeholder="Buscar películas..."
        class="search-input"
      />
      <button 
        v-if="searchQuery" 
        @click="clearSearch"
        class="clear-button"
      >
        ✕
      </button>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'SearchBar',
  emits: ['search', 'clear'],
  setup(props, { emit }) {
    const searchQuery = ref('')
    let searchTimeout = null

    const handleSearch = () => {
      // Debounce de búsqueda
      clearTimeout(searchTimeout)
      searchTimeout = setTimeout(() => {
        emit('search', searchQuery.value)
      }, 500)
    }

    const clearSearch = () => {
      searchQuery.value = ''
      emit('clear')
    }

    return {
      searchQuery,
      handleSearch,
      clearSearch
    }
  }
}
</script>

<style scoped>
.search-bar {
  width: 100%;
  margin-bottom: 2rem;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background-color: var(--card-bg);
  border-radius: 50px;
  padding: 0 1rem;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.search-input-wrapper:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 20px rgba(229, 9, 20, 0.3);
}

.search-icon {
  font-size: 1.2rem;
  margin-right: 0.75rem;
  color: var(--text-secondary);
}

.search-input {
  flex: 1;
  background: none;
  border: none;
  padding: 1rem 0;
  color: var(--text);
  font-size: 1rem;
  outline: none;
}

.search-input::placeholder {
  color: var(--text-secondary);
}

.clear-button {
  background: var(--hover);
  color: var(--text);
  border-radius: 50%;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.clear-button:hover {
  background: var(--primary);
  transform: scale(1.1);
}

@media (min-width: 768px) {
  .search-bar {
    max-width: 600px;
    margin: 0 auto 2rem;
  }
  
  .search-input {
    font-size: 1.1rem;
  }
}
</style>