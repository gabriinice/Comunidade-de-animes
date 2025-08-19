let currentUser = null;
let allAnimes = [];
let filteredAnimes = [];

// Carrossel
let currentSlide = 0;
let autoPlayInterval;

// Inicialização
document.addEventListener("DOMContentLoaded", function() {
  // Verificar login
  if (!authSystem.exigirAutenticacao()) {
    return;
  }

  currentUser = authSystem.obterUsuarioAtual();

  // Configurar interface
  atualizarInterfaceUsuario();
  carregarTodosAnimes();
  configurarEventListeners();

  // Inicializar carrossel
  setTimeout(() => {
    inicializarCarrossel();
  }, 100);
});

function atualizarInterfaceUsuario() {
  const userWelcome = document.getElementById('userWelcome');
  if (userWelcome && currentUser) {
    userWelcome.innerHTML = '';
    userWelcome.appendChild(document.createTextNode(`Olá, ${currentUser.username}! `));

    // Link admin
    if (currentUser.role === 'admin') {
      const adminLink = document.createElement('a');
      adminLink.href = 'painel-administrador.html';
      adminLink.textContent = 'Admin';
      userWelcome.appendChild(adminLink);
      userWelcome.appendChild(document.createTextNode(' | '));
    }
  }
}

function configurarEventListeners() {
  console.log('Configurando event listeners...');

  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
      e.preventDefault();
      authSystem.sair();
      window.location.href = 'login.html';
    });
    console.log('Event listener de logout configurado');
  }

  // Busca no cabeçalho
  const searchBtn = document.getElementById('searchBtn');
  const searchInput = document.getElementById('searchInput');

  if (searchBtn) {
    searchBtn.addEventListener('click', function(e) {
      e.preventDefault();
      console.log('Botão de busca clicado');
      aplicarFiltros();
    });
    console.log('Event listener de busca configurado');
  }

  if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        console.log('Enter pressionado na busca');
        aplicarFiltros();
      }
    });

    // Aplicar filtros quando o usuário digita (com debounce)
    let searchTimeout;
    searchInput.addEventListener('input', function() {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        console.log('Busca por input:', this.value);
        aplicarFiltros();
      }, 300);
    });
    console.log('Event listeners de input configurados');
  }

  // Filtros
  const genreFilter = document.getElementById('genreFilter');
  const ratingFilter = document.getElementById('ratingFilter');
  const likeFilter = document.getElementById('likeFilter');
  const clearFilters = document.getElementById('clearFilters');

  if (genreFilter) {
    genreFilter.addEventListener('change', function() {
      console.log('Filtro de gênero alterado:', this.value);
      aplicarFiltros();
    });
    console.log('Event listener de gênero configurado');
  }

  if (ratingFilter) {
    ratingFilter.addEventListener('change', function() {
      console.log('Filtro de rating alterado:', this.value);
      aplicarFiltros();
    });
    console.log('Event listener de rating configurado');
  }

  if (likeFilter) {
    likeFilter.addEventListener('change', function() {
      console.log('Filtro de curtida alterado:', this.value);
      aplicarFiltros();
    });
    console.log('Event listener de curtida configurado');
  }

  if (clearFilters) {
    clearFilters.addEventListener('click', function(e) {
      e.preventDefault();
      console.log('Limpando filtros...');

      // Limpar busca no cabeçalho
      const headerSearchInput = document.getElementById('searchInput');
      if (headerSearchInput) {
        headerSearchInput.value = '';
      }

      // Limpar filtros
      if (genreFilter) genreFilter.value = '';
      if (ratingFilter) ratingFilter.value = '';
      if (likeFilter) likeFilter.value = '';

      // Esconder seção de resultados
      const searchResults = document.getElementById('searchResults');
      if (searchResults) {
        searchResults.style.display = 'none';
      }

      console.log('Filtros limpos');
    });
    console.log('Event listener de limpar filtros configurado');
  }
}

function carregarTodosAnimes() {
  mostrarCarregamento(true);

  // Delay para loading
  setTimeout(() => {
    allAnimes = dataManager.obterTodosAnimes();
    filteredAnimes = [...allAnimes];
    ordenarAnimes('title');
    exibirAnimes(filteredAnimes);
    mostrarCarregamento(false);
  }, 300);
}

function aplicarFiltros() {
  console.log('=== Aplicando filtros ===');

  const searchInput = document.getElementById('searchInput');
  const genreFilter = document.getElementById('genreFilter');
  const ratingFilter = document.getElementById('ratingFilter');
  const likeFilter = document.getElementById('likeFilter');

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const genre = genreFilter ? genreFilter.value : '';
  const rating = ratingFilter ? ratingFilter.value : '';
  const like = likeFilter ? likeFilter.value : '';

  console.log('Filtros aplicados:', { query, genre, rating, like });
  console.log('Total de animes disponíveis:', allAnimes.length);
  console.log('Usuário atual:', currentUser);

  const searchResults = document.getElementById('searchResults');

  // Verificar filtros ativos
  const hasFilters = query || genre || rating || like;
  console.log('Tem filtros ativos:', hasFilters);

  if (hasFilters) {
    // Filtrar animes
    filteredAnimes = allAnimes.filter(anime => {
      // Busca por texto
      const matchesSearch = !query ||
        anime.title.toLowerCase().includes(query) ||
        anime.description.toLowerCase().includes(query) ||
        anime.genre.some(g => g.toLowerCase().includes(query));

      // Filtro gênero
      const matchesGenre = !genre || anime.genre.includes(genre);

      // Filtro rating
      let matchesRating = true;
      if (rating && currentUser) {
        const userRating = dataManager.obterAvaliacaoUsuario(currentUser.id, anime.id);
        matchesRating = userRating && userRating.rating >= parseInt(rating);
      } else if (rating && !currentUser) {
        matchesRating = false;
      }

      // Filtro curtida
      let matchesLike = true;
      if (like && currentUser) {
        const userLike = dataManager.obterCurtidaUsuario(currentUser.id, anime.id);
        if (like === 'true') {
          matchesLike = userLike && userLike.liked === true;
        } else if (like === 'false') {
          matchesLike = userLike && userLike.liked === false;
        }
      } else if (like && !currentUser) {
        matchesLike = false;
      }

      const matches = matchesSearch && matchesGenre && matchesRating && matchesLike;

      if (query && anime.title.toLowerCase().includes(query)) {
        console.log(`Anime "${anime.title}" - busca: ${matchesSearch}, gênero: ${matchesGenre}, rating: ${matchesRating}, like: ${matchesLike}, final: ${matches}`);
      }

      return matches;
    });

    console.log('Animes filtrados:', filteredAnimes.length);

    // Construir título dos resultados
    const filters = [];
    if (query) filters.push(`"${query}"`);
    if (genre) filters.push(`Gênero: ${genre}`);
    if (rating) filters.push(`${rating}+ estrelas`);
    if (like) filters.push(like === 'true' ? 'Gostei' : 'Não gostei');

    const title = filters.length > 0 ? `Resultados - ${filters.join(' | ')}` : 'Resultados';

    // Mostrar seção de resultados
    if (searchResults) {
      searchResults.style.display = 'block';
      const resultsTitle = searchResults.querySelector('h3');
      if (resultsTitle) {
        resultsTitle.textContent = title;
      }
      console.log('Seção de resultados mostrada');
    }

    exibirAnimes(filteredAnimes);
  } else {
    // Esconder seção de resultados se não há filtros
    if (searchResults) {
      searchResults.style.display = 'none';
      console.log('Seção de resultados escondida');
    }
  }
}

function ordenarAnimes(sortBy) {
  filteredAnimes.sort((a, b) => {
    switch (sortBy) {
      case 'title':
        return a.title.localeCompare(b.title);
      case 'episodes':
        return b.episodes - a.episodes;
      case 'status':
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  });
}

function exibirAnimes(animes) {
  const animeGrid = document.getElementById('animeGrid');

  if (!animeGrid) return;

  if (animes.length === 0) {
    animeGrid.innerHTML = '<div class="no-results">Nenhum anime encontrado.</div>';
    return;
  }

  animeGrid.innerHTML = '';

  animes.forEach(anime => {
    const animeCard = criarCardAnime(anime);
    animeGrid.appendChild(animeCard);
  });
}

function criarCardAnime(anime) {
  const card = document.createElement('div');
  card.className = 'anime-card';
  card.onclick = () => abrirDetalhesAnime(anime.id);

  const placeholderSvg = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjNGEzYTVhIi8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iI2NhYWFmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlbSBuw6NvIGVuY29udHJhZGE8L3RleHQ+Cjwvc3ZnPgo=";

  card.innerHTML = `
    <img src="${anime.image}" alt="${anime.title}" onerror="this.src='${placeholderSvg}'" />
    <div class="anime-info">
      <h3>${anime.title}</h3>
      <p class="anime-genre">${anime.genre.join(', ')}</p>
    </div>
  `;

  return card;
}

function abrirDetalhesAnime(animeId) {
  window.location.href = `anime-detalhes.html?id=${animeId}`;
}

function mostrarCarregamento(show) {
  const loading = document.getElementById('loading');
  const animeGrid = document.getElementById('animeGrid'); // Corrigido o ID

  if (show) {
    if (loading) loading.style.display = 'block';
    if (animeGrid) animeGrid.style.display = 'none';
  } else {
    if (loading) loading.style.display = 'none';
    if (animeGrid) animeGrid.style.display = 'grid';
  }
}

// Carrossel
function inicializarCarrossel() {
  const slides = document.querySelectorAll('.carousel-slide');

  if (slides.length === 0) {
    return;
  }

  // Event listeners clique
  slides.forEach(slide => {
    const animeId = slide.getAttribute('data-anime-id');
    if (animeId) {
      slide.addEventListener('click', function(e) {
        e.stopPropagation();
        abrirDetalhesAnime(parseInt(animeId));
      });
    }
  });

  showSlide(0);
  startAutoPlay();

  // Eventos teclado
  document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft') {
      moverSlide(-1);
    } else if (e.key === 'ArrowRight') {
      moverSlide(1);
    }
  });

  // Pausar auto-play no hover
  const carouselContainer = document.querySelector('.carousel-container');
  if (carouselContainer) {
    carouselContainer.addEventListener('mouseenter', function() {
      stopAutoPlay();
    });

    carouselContainer.addEventListener('mouseleave', function() {
      startAutoPlay();
    });
  }
}

function showSlide(index) {
  const slides = document.querySelectorAll('.carousel-slide');

  if (slides.length > 0) {
    // Remover active
    slides.forEach(slide => slide.classList.remove('active'));

    // Adicionar active
    if (slides[index]) {
      slides[index].classList.add('active');
    }
  }

  updateIndicators();
}

function moverSlide(direction) {
  const slides = document.querySelectorAll('.carousel-slide');
  const totalSlides = slides.length;

  if (totalSlides === 0) return;

  // Parar auto-play
  stopAutoPlay();

  currentSlide += direction;

  if (currentSlide >= totalSlides) {
    currentSlide = 0;
  } else if (currentSlide < 0) {
    currentSlide = totalSlides - 1;
  }

  showSlide(currentSlide);

  // Reiniciar auto-play
  setTimeout(() => {
    startAutoPlay();
  }, 2000);
}

function autoPlay() {
  moverSlide(1);
}

// Auto-play
function startAutoPlay() {
  stopAutoPlay();
  autoPlayInterval = setInterval(() => {
    const slides = document.querySelectorAll('.carousel-slide');
    const totalSlides = slides.length;

    if (totalSlides > 0) {
      currentSlide = (currentSlide + 1) % totalSlides;
      showSlide(currentSlide);
    }
  }, 5000);
}

function stopAutoPlay() {
  if (autoPlayInterval) {
    clearInterval(autoPlayInterval);
    autoPlayInterval = null;
  }
}


