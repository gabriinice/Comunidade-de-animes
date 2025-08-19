let currentUser = null;
let allAnimes = [];
let filteredAnimes = [];

// Verificar autenticação e inicializar página
document.addEventListener("DOMContentLoaded", function() {
  // Verificar se usuário está logado
  if (!authSystem.exigirAutenticacao()) {
    return;
  }

  currentUser = authSystem.obterUsuarioAtual();

  // Atualizar interface com informações do usuário
  atualizarInterfaceUsuario();

  // Carregar todos os animes
  carregarTodosAnimes();

  // Configurar event listeners
  configurarEventListeners();
});

function atualizarInterfaceUsuario() {
  const userWelcome = document.getElementById('userWelcome');
  if (userWelcome && currentUser) {
    // Limpar conteúdo anterior
    userWelcome.innerHTML = '';

    // Adicionar saudação
    userWelcome.appendChild(document.createTextNode(`Olá, ${currentUser.username}! `));

    // Adicionar link para admin se for admin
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
  }

  // Busca no cabeçalho
  const searchBtn = document.getElementById('searchBtn');
  const searchInput = document.getElementById('searchInput');

  if (searchBtn) {
    searchBtn.addEventListener('click', function(e) {
      e.preventDefault();
      aplicarFiltros();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        aplicarFiltros();
      }
    });

    // Aplicar filtros quando o usuário digita (com debounce)
    let searchTimeout;
    searchInput.addEventListener('input', function() {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        aplicarFiltros();
      }, 300);
    });
  }

  // Filtros
  const genreFilter = document.getElementById('genreFilter');
  const statusFilter = document.getElementById('statusFilter');
  const sortFilter = document.getElementById('sortFilter');
  const clearFilters = document.getElementById('clearFilters');

  if (genreFilter) {
    genreFilter.addEventListener('change', aplicarFiltros);
  }

  if (statusFilter) {
    statusFilter.addEventListener('change', aplicarFiltros);
  }

  if (sortFilter) {
    sortFilter.addEventListener('change', aplicarFiltros);
  }

  if (clearFilters) {
    clearFilters.addEventListener('click', function(e) {
      e.preventDefault();

      // Limpar busca no cabeçalho
      const headerSearchInput = document.getElementById('searchInput');
      if (headerSearchInput) {
        headerSearchInput.value = '';
      }

      // Limpar filtros
      if (genreFilter) genreFilter.value = '';
      if (statusFilter) statusFilter.value = '';
      if (sortFilter) sortFilter.value = 'title';

      // Aplicar filtros limpos
      aplicarFiltros();
    });
  }
}

function carregarTodosAnimes() {
  mostrarCarregamento(true);

  // Carregar animes diretamente
  allAnimes = dataManager.obterTodosAnimes();

  if (allAnimes.length === 0) {
    // Limpar localStorage e tentar novamente
    localStorage.removeItem('animes');
    dataManager.inicializarDados();
    allAnimes = dataManager.obterTodosAnimes();
  }

  filteredAnimes = [...allAnimes];

  // Ordenar por título por padrão
  ordenarAnimes('title');

  exibirAnimes(filteredAnimes);
  mostrarCarregamento(false);
}

function aplicarFiltros() {
  const searchInput = document.getElementById('searchInput');
  const genreFilter = document.getElementById('genreFilter');
  const statusFilter = document.getElementById('statusFilter');
  const sortFilter = document.getElementById('sortFilter');

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const genre = genreFilter ? genreFilter.value.trim() : '';
  const status = statusFilter ? statusFilter.value.trim() : '';
  const sort = sortFilter ? sortFilter.value : 'title';

  // Se não há animes carregados, não aplicar filtros
  if (!allAnimes || allAnimes.length === 0) {
    return;
  }

  // Filtrar animes baseado nos critérios
  filteredAnimes = allAnimes.filter(anime => {
    // Filtro de busca por texto
    const matchesSearch = !query ||
      anime.title.toLowerCase().includes(query) ||
      anime.description.toLowerCase().includes(query) ||
      anime.genre.some(g => g.toLowerCase().includes(query));

    // Filtro por gênero (verificar se o valor está vazio ou se o anime tem o gênero)
    const matchesGenre = !genre || genre === '' || anime.genre.includes(genre);

    // Filtro por status (verificar se o valor está vazio ou se o anime tem o status)
    const matchesStatus = !status || status === '' || anime.status === status;

    return matchesSearch && matchesGenre && matchesStatus;
  });

  // Ordenar animes
  ordenarAnimes(sort);

  exibirAnimes(filteredAnimes);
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
  const noResults = document.getElementById('noResults');

  if (!animeGrid) return;

  if (animes.length === 0) {
    animeGrid.innerHTML = '';
    if (noResults) noResults.style.display = 'block';
    return;
  }

  if (noResults) noResults.style.display = 'none';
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

  // Obter avaliação e curtida do usuário
  let userRatingHtml = '';
  let userLikeHtml = '';

  if (currentUser) {
    const userRating = dataManager.obterAvaliacaoUsuario(currentUser.id, anime.id);
    const userLike = dataManager.obterCurtidaUsuario(currentUser.id, anime.id);

    if (userRating) {
      userRatingHtml = `<div class="user-rating">⭐ ${userRating.rating}/5</div>`;
    }

    if (userLike) {
      const likeClass = userLike.liked ? 'liked' : 'disliked';
      const likeText = userLike.liked ? '👍 Gostei' : '👎 Não gostei';
      userLikeHtml = `<div class="user-like ${likeClass}">${likeText}</div>`;
    }
  }

  card.innerHTML = `
    <img src="${anime.image}" alt="${anime.title}" onerror="this.src='${placeholderSvg}'" />
    <div class="anime-info">
      <h3>${anime.title}</h3>
      <p class="anime-genre">${anime.genre.join(', ')}</p>
      <p class="anime-episodes">${anime.episodes} episódios</p>
      <p class="anime-status">${anime.status}</p>
      ${userRatingHtml}
      ${userLikeHtml}
    </div>
  `;

  return card;
}

function abrirDetalhesAnime(animeId) {
  window.location.href = `anime-detalhes.html?id=${animeId}`;
}

function mostrarCarregamento(show) {
  const loading = document.getElementById('loading');
  const animeGrid = document.getElementById('animeGrid');

  if (show) {
    if (loading) loading.style.display = 'block';
    if (animeGrid) animeGrid.style.display = 'none';
  } else {
    if (loading) loading.style.display = 'none';
    if (animeGrid) animeGrid.style.display = 'grid';
  }
}
