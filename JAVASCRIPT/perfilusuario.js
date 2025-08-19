let currentUser = null;

document.addEventListener("DOMContentLoaded", function() {
  // Verificar autenticação
  if (!authSystem.exigirAutenticacao()) {
    return;
  }

  currentUser = authSystem.obterUsuarioAtual();

  // Atualizar interface do usuário
  atualizarInterfaceUsuario();

  // Carregar dados do perfil
  carregarDadosPerfil();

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

function carregarDadosPerfil() {
  // Carregar informações básicas
  document.getElementById('username').textContent = currentUser.username;
  document.getElementById('email').textContent = currentUser.email;
  document.getElementById('userRole').textContent = currentUser.role === 'admin' ? 'Administrador' : 'Usuário';

  const memberSince = new Date(currentUser.createdAt).toLocaleDateString('pt-BR');
  document.getElementById('memberSince').textContent = memberSince;

  // Carregar estatísticas
  carregarEstatisticasUsuario();

  // Carregar atividade recente
  carregarAtividadeRecente();

  // Carregar animes favoritos
  carregarAnimesFavoritos();
}

function carregarEstatisticasUsuario() {
  const user = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);

  // Contar listas
  const totalLists = user.lists ? user.lists.length : 0;
  document.getElementById('totalLists').textContent = totalLists;

  // Contar animes únicos em todas as listas
  const uniqueAnimes = new Set();
  if (user.lists) {
    user.lists.forEach(list => {
      list.animes.forEach(anime => {
        uniqueAnimes.add(anime.animeId);
      });
    });
  }
  document.getElementById('totalAnimes').textContent = uniqueAnimes.size;

  // Contar avaliações
  const totalRatings = user.ratings ? Object.keys(user.ratings).length : 0;
  document.getElementById('totalRatings').textContent = totalRatings;

  // Contar comentários
  let totalComments = 0;
  if (user.comments) {
    Object.values(user.comments).forEach(animeComments => {
      totalComments += animeComments.length;
    });
  }
  document.getElementById('totalComments').textContent = totalComments;
}

function carregarAtividadeRecente() {
  const activityList = document.getElementById('activityList');
  const activities = [];

  const user = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);

  // Atividades de avaliações
  if (user.ratings) {
    Object.entries(user.ratings).forEach(([animeId, rating]) => {
      const anime = dataManager.obterAnimePorId(parseInt(animeId));
      if (anime) {
        activities.push({
          date: new Date(rating.ratedAt),
          text: `Avaliou "${anime.title}" com ${rating.rating} estrelas`,
          type: 'rating'
        });
      }
    });
  }

  // Atividades de comentários
  if (user.comments) {
    Object.entries(user.comments).forEach(([animeId, comments]) => {
      const anime = dataManager.obterAnimePorId(parseInt(animeId));
      if (anime) {
        comments.forEach(comment => {
          activities.push({
            date: new Date(comment.createdAt),
            text: `Comentou em "${anime.title}"`,
            type: 'comment'
          });
        });
      }
    });
  }

  // Atividades de likes
  if (user.likes) {
    Object.entries(user.likes).forEach(([animeId, like]) => {
      const anime = dataManager.obterAnimePorId(parseInt(animeId));
      if (anime) {
        activities.push({
          date: new Date(like.likedAt),
          text: `${like.liked ? 'Gostou' : 'Não gostou'} de "${anime.title}"`,
          type: 'like'
        });
      }
    });
  }

  // Ordenar por data (mais recente primeiro)
  activities.sort((a, b) => b.date - a.date);

  // Mostrar apenas as 10 mais recentes
  const recentActivities = activities.slice(0, 10);

  if (recentActivities.length === 0) {
    activityList.innerHTML = '<p>Nenhuma atividade recente</p>';
    return;
  }

  activityList.innerHTML = recentActivities.map(activity => `
    <div class="activity-item">
      <div class="activity-date">${activity.date.toLocaleDateString('pt-BR')}</div>
      <div class="activity-text">${activity.text}</div>
    </div>
  `).join('');
}

function carregarAnimesFavoritos() {
  const favoriteAnimesContainer = document.getElementById('favoriteAnimes');
  const user = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);

  if (!user.ratings) {
    favoriteAnimesContainer.innerHTML = '<p>Nenhum anime avaliado ainda</p>';
    return;
  }

  // Obter animes com avaliação 4 ou 5 estrelas
  const favoriteAnimes = Object.entries(user.ratings)
    .filter(([animeId, rating]) => rating.rating >= 4)
    .map(([animeId, rating]) => {
      const anime = dataManager.obterAnimePorId(parseInt(animeId));
      return anime ? { ...anime, userRating: rating.rating } : null;
    })
    .filter(anime => anime !== null)
    .sort((a, b) => b.userRating - a.userRating)
    .slice(0, 6); // Mostrar apenas os 6 melhores

  if (favoriteAnimes.length === 0) {
    favoriteAnimesContainer.innerHTML = '<p>Nenhum anime favorito (avalie com 4+ estrelas)</p>';
    return;
  }

  favoriteAnimesContainer.innerHTML = favoriteAnimes.map(anime => `
    <div class="favorite-anime" onclick="abrirDetalhesAnime(${anime.id})">
      <img src="${anime.image}" alt="${anime.title}" />
      <div class="favorite-anime-title">${anime.title}</div>
      <div class="favorite-anime-rating">${'⭐'.repeat(anime.userRating)}</div>
    </div>
  `).join('');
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

  // Editar perfil
  const editProfileBtn = document.getElementById('editProfileBtn');
  if (editProfileBtn) {
    editProfileBtn.addEventListener('click', function() {
      abrirModalEditarPerfil();
    });
  }

  // Alterar senha
  const changePasswordBtn = document.getElementById('changePasswordBtn');
  if (changePasswordBtn) {
    changePasswordBtn.addEventListener('click', function() {
      abrirModalAlterarSenha();
    });
  }

  // Excluir conta
  const deleteAccountBtn = document.getElementById('deleteAccountBtn');
  if (deleteAccountBtn) {
    deleteAccountBtn.addEventListener('click', function() {
      excluirConta();
    });
  }

  // Modais
  configurarEventListenersModal();
}

function configurarEventListenersModal() {
  // Modal de editar perfil
  const editModal = document.getElementById('editProfileModal');
  const editCloseBtn = editModal.querySelector('.close');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const editForm = document.getElementById('editProfileForm');

  editCloseBtn.addEventListener('click', () => fecharModal('editProfileModal'));
  cancelEditBtn.addEventListener('click', () => fecharModal('editProfileModal'));
  editForm.addEventListener('submit', manipularEdicaoPerfil);

  // Modal de alterar senha
  const passwordModal = document.getElementById('changePasswordModal');
  const passwordCloseBtn = passwordModal.querySelector('.close');
  const cancelPasswordBtn = document.getElementById('cancelPasswordBtn');
  const passwordForm = document.getElementById('changePasswordForm');

  passwordCloseBtn.addEventListener('click', () => fecharModal('changePasswordModal'));
  cancelPasswordBtn.addEventListener('click', () => fecharModal('changePasswordModal'));
  passwordForm.addEventListener('submit', manipularAlteracaoSenha);

  // Fechar modais clicando fora
  window.addEventListener('click', function(event) {
    if (event.target === editModal) {
      fecharModal('editProfileModal');
    }
    if (event.target === passwordModal) {
      fecharModal('changePasswordModal');
    }
  });
}

function abrirModalEditarPerfil() {
  document.getElementById('newUsername').value = currentUser.username;
  document.getElementById('newEmail').value = currentUser.email;
  document.getElementById('editProfileModal').style.display = 'block';
}

function abrirModalAlterarSenha() {
  document.getElementById('changePasswordForm').reset();
  document.getElementById('changePasswordModal').style.display = 'block';
}

function fecharModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

function manipularEdicaoPerfil(e) {
  e.preventDefault();

  const newUsername = document.getElementById('newUsername').value.trim();
  const newEmail = document.getElementById('newEmail').value.trim();

  if (!newUsername || !newEmail) {
    alert('Todos os campos são obrigatórios');
    return;
  }

  try {
    const updatedUser = authSystem.atualizarPerfil({
      username: newUsername,
      email: newEmail
    });

    if (updatedUser) {
      currentUser = updatedUser;
      carregarDadosPerfil();
      atualizarInterfaceUsuario();
      fecharModal('editProfileModal');
      alert('Perfil atualizado com sucesso!');
    }
  } catch (error) {
    alert('Erro ao atualizar perfil: ' + error.message);
  }
}

function manipularAlteracaoSenha(e) {
  e.preventDefault();

  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword = document.getElementById('newPassword').value;
  const confirmNewPassword = document.getElementById('confirmNewPassword').value;

  try {
    authSystem.alterarSenha(currentPassword, newPassword, confirmNewPassword);
    fecharModal('changePasswordModal');
    alert('Senha alterada com sucesso!');
  } catch (error) {
    alert('Erro ao alterar senha: ' + error.message);
  }
}

function excluirConta() {
  const password = prompt('Digite sua senha para confirmar a exclusão da conta:');
  if (!password) return;

  if (confirm('Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.')) {
    try {
      authSystem.excluirConta(password);
      alert('Conta excluída com sucesso.');
      window.location.href = 'login.html';
    } catch (error) {
      alert('Erro ao excluir conta: ' + error.message);
    }
  }
}

function abrirDetalhesAnime(animeId) {
  window.location.href = `anime-detalhes.html?id=${animeId}`;
}
