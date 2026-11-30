<template>
  <nav class="bottom-nav">
    <router-link
      to="/"
      class="nav-item"
      :class="{ active: $route.name === 'home' || $route.name === 'detail' }"
    >
      <span class="nav-icon">📋</span>
      <span>Liste</span>
    </router-link>

    <router-link to="/new" class="nav-item nav-item--add" aria-label="Ajouter">
      <span class="nav-icon-add">+</span>
    </router-link>

    <button class="nav-item" disabled>
      <span class="nav-icon">🔔</span>
      <span>Bientôt</span>
    </button>
  </nav>
</template>