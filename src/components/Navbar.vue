<template>
  <nav class="navbar">
    <div class="container">
      <div class="navbar-content">
        <router-link to="/" class="logo">
          <span class="logo-icon">🎬</span>
          <span class="logo-text">MovieApp</span>
        </router-link>

        <button class="menu-toggle" @click="toggleMenu" :class="{ active: menuOpen }">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div class="nav-links" :class="{ open: menuOpen }">
          <router-link to="/" class="nav-link" @click="closeMenu">
            Inicio
          </router-link>
          <router-link to="/favorites" class="nav-link favorites-link" @click="closeMenu">
            <span>❤️</span>
            Favoritos
            <span v-if="favoritesCount > 0" class="badge">{{ favoritesCount }}</span>
          </router-link>
        </div>
      </div>
    </div>
  </nav>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import favoritesService from '../services/favorites'

export default {
  name: 'Navbar',
  setup() {
    const menuOpen = ref(false)
    const favoritesCount = ref(0)

    const toggleMenu = () => {
      menuOpen.value = !menuOpen.value
    }

    const closeMenu = () => {
      menuOpen.value = false
    }

    const updateFavoritesCount = () => {
      favoritesCount.value = favoritesService.getFavorites().length
    }

    onMounted(() => {
      updateFavoritesCount()
      // Actualizar el contador cada segundo
      setInterval(updateFavoritesCount, 1000)
    })

    return {
      menuOpen,
      favoritesCount,
      toggleMenu,
      closeMenu
    }
  }
}
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background-color: var(--secondary);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
  z-index: 1000;
  height: 70px;
}

.navbar-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 70px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary);
  transition: transform 0.3s ease;
}

.logo:hover {
  transform: scale(1.05);
}

.logo-icon {
  font-size: 2rem;
}

.logo-text {
  display: none;
}

.menu-toggle {
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: none;
  padding: 0.5rem;
  z-index: 1001;
}

.menu-toggle span {
  width: 25px;
  height: 3px;
  background-color: var(--text);
  transition: all 0.3s ease;
  border-radius: 2px;
}

.menu-toggle.active span:nth-child(1) {
  transform: rotate(45deg) translate(8px, 8px);
}

.menu-toggle.active span:nth-child(2) {
  opacity: 0;
}

.menu-toggle.active span:nth-child(3) {
  transform: rotate(-45deg) translate(7px, -7px);
}

.nav-links {
  position: fixed;
  top: 70px;
  left: 0;
  right: 0;
  background-color: var(--secondary);
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 1rem 0;
  transform: translateY(-100%);
  transition: transform 0.3s ease;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.5);
}

.nav-links.open {
  transform: translateY(0);
}

.nav-link {
  padding: 1rem 2rem;
  font-size: 1.1rem;
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-link:hover {
  background-color: var(--hover);
  border-left-color: var(--primary);
}

.nav-link.router-link-active {
  background-color: var(--hover);
  border-left-color: var(--primary);
  color: var(--primary);
}

.favorites-link {
  position: relative;
}

.badge {
  background-color: var(--primary);
  color: var(--text);
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: bold;
  margin-left: auto;
}

/* Tablet y desktop */
@media (min-width: 768px) {
  .logo-text {
    display: inline;
  }

  .menu-toggle {
    display: none;
  }

  .nav-links {
    position: static;
    flex-direction: row;
    gap: 2rem;
    padding: 0;
    transform: none;
    background: none;
    box-shadow: none;
  }

  .nav-link {
    padding: 0.5rem 0;
    border-left: none;
    border-bottom: 2px solid transparent;
  }

  .nav-link:hover {
    background: none;
    border-left: none;
    border-bottom-color: var(--primary);
  }

  .nav-link.router-link-active {
    background: none;
    border-left: none;
    border-bottom-color: var(--primary);
  }

  .badge {
    margin-left: 0.5rem;
  }
}
</style>