let currentUser = null;
let allUsers = [];
let allComments = [];

document.addEventListener("DOMContentLoaded", function() {
  // Verificar se é admin
  if (!authSystem.exigirAdmin()) {
    return;
  }

  currentUser = authSystem.obterUsuarioAtual();

  // Atualizar interface do usuário
  atualizarInterfaceUsuario();

  // Carregar dados
  carregarDadosAdmin();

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

    // Como estamos no painel admin, não precisamos do link Admin aqui
    // mas mantemos a consistência da estrutura
  }
}

function carregarDadosAdmin() {
  // Carregar estatísticas gerais
  carregarEstatisticasGerais();

  // Carregar usuários
  carregarUsuarios();

  // Carregar comentários
  carregarComentarios();

  // Carregar estatísticas detalhadas
  carregarEstatisticasDetalhadas();

  // Carregar filtro de animes
  carregarFiltroAnimes();
}

function carregarEstatisticasGerais() {
  allUsers = dataManager.obterTodosUsuarios();
  const animes = dataManager.obterTodosAnimes();

  // Total de usuários
  document.getElementById('totalUsers').textContent = allUsers.length;

  // Total de animes
  document.getElementById('totalAnimes').textContent = animes.length;

  // Total de comentários
  let totalComments = 0;
  allUsers.forEach(user => {
    if (user.comments) {
      Object.values(user.comments).forEach(animeComments => {
        totalComments += animeComments.length;
      });
    }
  });
  document.getElementById('totalComments').textContent = totalComments;

  // Total de avaliações
  let totalRatings = 0;
  allUsers.forEach(user => {
    if (user.ratings) {
      totalRatings += Object.keys(user.ratings).length;
    }
  });
  document.getElementById('totalRatings').textContent = totalRatings;
}

function carregarUsuarios(searchTerm = '') {
  const usersTableBody = document.getElementById('usersTableBody');

  let filteredUsers = allUsers;
  if (searchTerm) {
    filteredUsers = allUsers.filter(user =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  usersTableBody.innerHTML = filteredUsers.map(user => `
    <tr>
      <td>${user.id}</td>
      <td>${user.username}</td>
      <td>${user.email}</td>
      <td><span class="user-role ${user.role}">${user.role === 'admin' ? 'Admin' : 'Usuário'}</span></td>
      <td>${new Date(user.createdAt).toLocaleDateString('pt-BR')}</td>
      <td>
        <button class="action-btn edit-btn" onclick="editarUsuario(${user.id})">Editar</button>
        ${user.role === 'user' ?
          `<button class="action-btn promote-btn" onclick="promoverUsuario(${user.id})">Promover</button>` :
          user.id !== currentUser.id ? `<button class="action-btn promote-btn" onclick="rebaixarUsuario(${user.id})">Rebaixar</button>` : ''
        }
        ${user.id !== currentUser.id ? `<button class="action-btn delete-btn" onclick="excluirUsuario(${user.id})">Excluir</button>` : ''}
      </td>
    </tr>
  `).join('');
}

function carregarComentarios(animeFilter = '') {
  const commentsList = document.getElementById('adminCommentsList');
  allComments = [];

  // Coletar todos os comentários
  allUsers.forEach(user => {
    if (user.comments) {
      Object.entries(user.comments).forEach(([animeId, comments]) => {
        const anime = dataManager.obterAnimePorId(parseInt(animeId));
        if (anime) {
          comments.forEach(comment => {
            allComments.push({
              ...comment,
              username: user.username,
              userId: user.id,
              animeId: parseInt(animeId),
              animeTitle: anime.title
            });
          });
        }
      });
    }
  });

  // Filtrar por anime se especificado
  let filteredComments = allComments;
  if (animeFilter) {
    filteredComments = allComments.filter(comment => comment.animeId === parseInt(animeFilter));
  }

  // Ordenar por data (mais recente primeiro)
  filteredComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Mostrar apenas os 20 mais recentes
  const recentComments = filteredComments.slice(0, 20);

  if (recentComments.length === 0) {
    commentsList.innerHTML = '<p>Nenhum comentário encontrado.</p>';
    return;
  }

  commentsList.innerHTML = recentComments.map(comment => `
    <div class="admin-comment">
      <div class="comment-header">
        <div class="comment-info">
          <span class="comment-user">${comment.username}</span>
          <span class="comment-anime">em "${comment.animeTitle}"</span>
        </div>
        <span class="comment-date">${new Date(comment.createdAt).toLocaleDateString('pt-BR')}</span>
      </div>
      <div class="comment-text">${comment.text}</div>
      <div class="comment-actions">
        <button class="action-btn delete-btn" onclick="adminExcluirComentario(${comment.userId}, ${comment.animeId}, ${comment.id})">
          Excluir Comentário
        </button>
      </div>
    </div>
  `).join('');
}

function carregarEstatisticasDetalhadas() {
  carregarAnimesTopAvaliados();
  carregarUsuariosMaisAtivos();
  carregarGenerosPopulares();
}

function carregarAnimesTopAvaliados() {
  const container = document.getElementById('topRatedAnimes');
  const animes = dataManager.obterTodosAnimes();
  const animeRatings = {};

  // Calcular média de avaliações para cada anime
  allUsers.forEach(user => {
    if (user.ratings) {
      Object.entries(user.ratings).forEach(([animeId, rating]) => {
        if (!animeRatings[animeId]) {
          animeRatings[animeId] = { total: 0, count: 0 };
        }
        animeRatings[animeId].total += rating.rating;
        animeRatings[animeId].count += 1;
      });
    }
  });

  // Calcular médias e ordenar
  const topAnimes = Object.entries(animeRatings)
    .map(([animeId, data]) => {
      const anime = dataManager.obterAnimePorId(parseInt(animeId));
      return anime ? {
        title: anime.title,
        average: (data.total / data.count).toFixed(1),
        count: data.count
      } : null;
    })
    .filter(item => item !== null)
    .sort((a, b) => b.average - a.average)
    .slice(0, 5);

  container.innerHTML = topAnimes.map(anime => `
    <div class="stat-item">
      <span class="stat-label">${anime.title}</span>
      <span class="stat-value">${anime.average}⭐ (${anime.count})</span>
    </div>
  `).join('');
}

function carregarUsuariosMaisAtivos() {
  const container = document.getElementById('mostActiveUsers');

  const userActivity = allUsers.map(user => {
    let activity = 0;

    // Contar comentários
    if (user.comments) {
      Object.values(user.comments).forEach(animeComments => {
        activity += animeComments.length;
      });
    }

    // Contar avaliações
    if (user.ratings) {
      activity += Object.keys(user.ratings).length;
    }

    // Contar likes
    if (user.likes) {
      activity += Object.keys(user.likes).length;
    }

    return {
      username: user.username,
      activity: activity
    };
  })
  .sort((a, b) => b.activity - a.activity)
  .slice(0, 5);

  container.innerHTML = userActivity.map(user => `
    <div class="stat-item">
      <span class="stat-label">${user.username}</span>
      <span class="stat-value">${user.activity} ações</span>
    </div>
  `).join('');
}

function carregarGenerosPopulares() {
  const container = document.getElementById('popularGenres');
  const animes = dataManager.obterTodosAnimes();
  const genreCount = {};

  // Contar quantos animes têm cada gênero
  animes.forEach(anime => {
    anime.genre.forEach(genre => {
      genreCount[genre] = (genreCount[genre] || 0) + 1;
    });
  });

  const topGenres = Object.entries(genreCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  container.innerHTML = topGenres.map(([genre, count]) => `
    <div class="stat-item">
      <span class="stat-label">${genre}</span>
      <span class="stat-value">${count} animes</span>
    </div>
  `).join('');
}

function carregarFiltroAnimes() {
  const select = document.getElementById('animeFilterSelect');
  const animes = dataManager.obterTodosAnimes();

  select.innerHTML = '<option value="">Todos os animes</option>' +
    animes.map(anime => `<option value="${anime.id}">${anime.title}</option>`).join('');
}

function configurarEventListeners() {
  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
      e.preventDefault();
      authSystem.sair();
      window.location.href = 'login.html';
    });
  }

  // Busca de usuários
  const searchUsersBtn = document.getElementById('searchUsersBtn');
  const userSearchInput = document.getElementById('userSearchInput');
  const showAllUsersBtn = document.getElementById('showAllUsersBtn');

  if (searchUsersBtn) {
    searchUsersBtn.addEventListener('click', function() {
      const searchTerm = userSearchInput.value.trim();
      carregarUsuarios(searchTerm);
    });
  }

  if (userSearchInput) {
    userSearchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        const searchTerm = this.value.trim();
        carregarUsuarios(searchTerm);
      }
    });
  }

  if (showAllUsersBtn) {
    showAllUsersBtn.addEventListener('click', function() {
      userSearchInput.value = '';
      carregarUsuarios();
    });
  }

  // Filtro de comentários
  const filterCommentsBtn = document.getElementById('filterCommentsBtn');
  const animeFilterSelect = document.getElementById('animeFilterSelect');
  const showAllCommentsBtn = document.getElementById('showAllCommentsBtn');

  if (filterCommentsBtn) {
    filterCommentsBtn.addEventListener('click', function() {
      const animeFilter = animeFilterSelect.value;
      carregarComentarios(animeFilter);
    });
  }

  if (showAllCommentsBtn) {
    showAllCommentsBtn.addEventListener('click', function() {
      animeFilterSelect.value = '';
      carregarComentarios();
    });
  }

  // Modal de editar usuário
  configurarEventListenersModal();
}

function configurarEventListenersModal() {
  const modal = document.getElementById('editUserModal');
  const closeBtn = modal.querySelector('.close');
  const cancelBtn = document.getElementById('cancelEditUserBtn');
  const form = document.getElementById('editUserForm');

  closeBtn.addEventListener('click', () => fecharModal());
  cancelBtn.addEventListener('click', () => fecharModal());
  form.addEventListener('submit', manipularEdicaoUsuario);

  // Fechar modal clicando fora
  window.addEventListener('click', function(event) {
    if (event.target === modal) {
      fecharModal();
    }
  });
}

function editarUsuario(userId) {
  const user = allUsers.find(u => u.id === userId);
  if (!user) return;

  document.getElementById('editUserId').value = user.id;
  document.getElementById('editUsername').value = user.username;
  document.getElementById('editUserEmail').value = user.email;
  document.getElementById('editUserRole').value = user.role;

  document.getElementById('editUserModal').style.display = 'block';
}

function fecharModal() {
  document.getElementById('editUserModal').style.display = 'none';
}

function manipularEdicaoUsuario(e) {
  e.preventDefault();

  const userId = parseInt(document.getElementById('editUserId').value);
  const username = document.getElementById('editUsername').value.trim();
  const email = document.getElementById('editUserEmail').value.trim();
  const role = document.getElementById('editUserRole').value;

  if (!username || !email) {
    alert('Todos os campos são obrigatórios');
    return;
  }

  const result = dataManager.atualizarUsuario(userId, { username, email, role });
  if (result) {
    fecharModal();
    allUsers = dataManager.obterTodosUsuarios();
    carregarUsuarios();
    alert('Usuário atualizado com sucesso!');
  } else {
    alert('Erro ao atualizar usuário');
  }
}

function promoverUsuario(userId) {
  if (confirm('Promover usuário para administrador?')) {
    try {
      authSystem.promoverParaAdmin(userId);
      allUsers = dataManager.obterTodosUsuarios();
      carregarUsuarios();
      alert('Usuário promovido com sucesso!');
    } catch (error) {
      alert('Erro: ' + error.message);
    }
  }
}

function rebaixarUsuario(userId) {
  if (confirm('Rebaixar administrador para usuário comum?')) {
    try {
      authSystem.rebaixarDeAdmin(userId);
      allUsers = dataManager.obterTodosUsuarios();
      carregarUsuarios();
      alert('Usuário rebaixado com sucesso!');
    } catch (error) {
      alert('Erro: ' + error.message);
    }
  }
}

function excluirUsuario(userId) {
  const user = allUsers.find(u => u.id === userId);
  if (confirm(`Excluir usuário "${user.username}"? Esta ação não pode ser desfeita.`)) {
    dataManager.excluirUsuario(userId);
    allUsers = dataManager.obterTodosUsuarios();
    carregarUsuarios();
    carregarEstatisticasGerais();
    alert('Usuário excluído com sucesso!');
  }
}

function adminExcluirComentario(userId, animeId, commentId) {
  if (confirm('Excluir este comentário?')) {
    const result = dataManager.adminExcluirComentario(userId, animeId, commentId);
    if (result) {
      carregarComentarios();
      carregarEstatisticasGerais();
      alert('Comentário excluído com sucesso!');
    } else {
      alert('Erro ao excluir comentário');
    }
  }
}
