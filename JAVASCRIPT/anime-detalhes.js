let currentUser = null;
let currentAnime = null;
let animeId = null;

document.addEventListener("DOMContentLoaded", function() {
  // Verificar login
  if (!authSystem.exigirAutenticacao()) {
    return;
  }

  currentUser = authSystem.obterUsuarioAtual();

  // Obter ID da URL
  const urlParams = new URLSearchParams(window.location.search);
  animeId = parseInt(urlParams.get('id'));

  if (!animeId) {
    alert('Anime não encontrado');
    window.location.href = 'anime-pagprincipal.html';
    return;
  }

  // Carregar dados
  carregarDetalhesAnime();
  atualizarInterfaceUsuario();
  configurarEventListeners();
  carregarListasUsuario();
  carregarComentarios();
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

function carregarDetalhesAnime() {
  currentAnime = dataManager.obterAnimePorId(animeId);

  if (!currentAnime) {
    alert('Anime não encontrado');
    window.location.href = 'anime-listas.html';
    return;
  }

  // Preencher dados
  document.getElementById('animeImage').src = currentAnime.image;
  document.getElementById('animeImage').alt = currentAnime.title;
  document.getElementById('animeTitle').textContent = currentAnime.title;
  document.getElementById('animeGenres').textContent = currentAnime.genre.join(', ');
  document.getElementById('animeEpisodes').textContent = currentAnime.episodes;
  document.getElementById('animeStatus').textContent = currentAnime.status;
  document.getElementById('animeDescription').textContent = currentAnime.description;

  carregarAvaliacaoUsuario();
  carregarCurtidaUsuario();
}

function carregarAvaliacaoUsuario() {
  const userRating = dataManager.obterAvaliacaoUsuario(currentUser.id, animeId);
  const stars = document.querySelectorAll('.star');
  const currentRatingText = document.getElementById('currentRating');
  const removeRatingBtn = document.getElementById('removeRatingBtn');

  if (userRating) {
    // Destacar estrelas
    stars.forEach((star, index) => {
      if (index < userRating.rating) {
        star.classList.add('active');
      } else {
        star.classList.remove('active');
      }
    });

    currentRatingText.textContent = `Sua avaliação: ${userRating.rating} estrelas`;
    removeRatingBtn.style.display = 'inline-block';
  } else {
    stars.forEach(star => star.classList.remove('active'));
    currentRatingText.textContent = 'Nenhuma avaliação';
    removeRatingBtn.style.display = 'none';
  }
}

function carregarCurtidaUsuario() {
  const userLike = dataManager.obterCurtidaUsuario(currentUser.id, animeId);
  const likeBtn = document.getElementById('likeBtn');
  const dislikeBtn = document.getElementById('dislikeBtn');
  const currentLikeText = document.getElementById('currentLike');
  const removeLikeBtn = document.getElementById('removeLikeBtn');

  // Reset botões
  likeBtn.classList.remove('active');
  dislikeBtn.classList.remove('active');

  if (userLike) {
    if (userLike.liked) {
      likeBtn.classList.add('active');
      currentLikeText.textContent = 'Você gostou deste anime';
    } else {
      dislikeBtn.classList.add('active');
      currentLikeText.textContent = 'Você não gostou deste anime';
    }
    removeLikeBtn.style.display = 'inline-block';
  } else {
    currentLikeText.textContent = '';
    removeLikeBtn.style.display = 'none';
  }
}

function carregarListasUsuario() {
  const userListsSelect = document.getElementById('userLists');
  const user = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);

  userListsSelect.innerHTML = '<option value="">Selecione uma lista</option>';

  if (user && user.lists) {
    user.lists.forEach(list => {
      const option = document.createElement('option');
      option.value = list.id;
      option.textContent = list.name;
      userListsSelect.appendChild(option);
    });
  }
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

  // Avaliação por estrelas
  const stars = document.querySelectorAll('.star');
  stars.forEach(star => {
    star.addEventListener('click', function() {
      const rating = parseInt(this.dataset.rating);
      dataManager.avaliarAnime(currentUser.id, animeId, rating);
      carregarAvaliacaoUsuario();
    });
  });

  // Remover avaliação
  const removeRatingBtn = document.getElementById('removeRatingBtn');
  if (removeRatingBtn) {
    removeRatingBtn.addEventListener('click', function() {
      dataManager.removerAvaliacao(currentUser.id, animeId);
      carregarAvaliacaoUsuario();
    });
  }

  // Like/Dislike
  const likeBtn = document.getElementById('likeBtn');
  const dislikeBtn = document.getElementById('dislikeBtn');
  const removeLikeBtn = document.getElementById('removeLikeBtn');

  if (likeBtn) {
    likeBtn.addEventListener('click', function() {
      dataManager.definirCurtidaAnime(currentUser.id, animeId, true);
      carregarCurtidaUsuario();
    });
  }

  if (dislikeBtn) {
    dislikeBtn.addEventListener('click', function() {
      dataManager.definirCurtidaAnime(currentUser.id, animeId, false);
      carregarCurtidaUsuario();
    });
  }

  if (removeLikeBtn) {
    removeLikeBtn.addEventListener('click', function() {
      dataManager.removerCurtida(currentUser.id, animeId);
      carregarCurtidaUsuario();
    });
  }

  // Adicionar à lista
  const addToListBtn = document.getElementById('addToListBtn');
  if (addToListBtn) {
    addToListBtn.addEventListener('click', function() {
      const listId = parseInt(document.getElementById('userLists').value);
      if (!listId) {
        alert('Selecione uma lista');
        return;
      }

      const result = dataManager.adicionarAnimeNaLista(currentUser.id, listId, animeId);
      if (result) {
        alert('Anime adicionado à lista com sucesso!');
      } else {
        alert('Erro ao adicionar anime à lista');
      }
    });
  }

  // Adicionar comentário
  const addCommentBtn = document.getElementById('addCommentBtn');
  if (addCommentBtn) {
    addCommentBtn.addEventListener('click', function() {
      const commentText = document.getElementById('commentText').value.trim();
      if (!commentText) {
        alert('Digite um comentário');
        return;
      }

      const result = dataManager.adicionarComentario(currentUser.id, animeId, commentText);
      if (result) {
        document.getElementById('commentText').value = '';
        carregarComentarios();
      } else {
        alert('Erro ao adicionar comentário');
      }
    });
  }
}

function carregarComentarios() {
  const commentsList = document.getElementById('commentsList');
  const comments = dataManager.obterTodosComentariosDoAnime(animeId);

  commentsList.innerHTML = '';

  if (comments.length === 0) {
    commentsList.innerHTML = '<p>Nenhum comentário ainda. Seja o primeiro a comentar!</p>';
    return;
  }

  comments.forEach(comment => {
    const commentElement = criarElementoComentario(comment);
    commentsList.appendChild(commentElement);
  });
}

function criarElementoComentario(comment) {
  const commentDiv = document.createElement('div');
  commentDiv.className = 'comment';
  commentDiv.dataset.commentId = comment.id;
  commentDiv.dataset.userId = comment.userId;

  const date = new Date(comment.createdAt).toLocaleDateString('pt-BR');
  const isOwner = comment.userId === currentUser.id;
  const isAdmin = currentUser.role === 'admin';

  commentDiv.innerHTML = `
    <div class="comment-header">
      <span class="comment-author">${comment.username}</span>
      <span class="comment-date">${date}</span>
    </div>
    <div class="comment-text">${comment.text}</div>
    <div class="comment-actions">
      ${isOwner ? `
        <button class="edit-btn" onclick="editarComentario(${comment.id})">Editar</button>
        <button class="delete-btn" onclick="excluirComentario(${comment.id}, ${comment.userId})">Excluir</button>
      ` : ''}
      ${isAdmin && !isOwner ? `
        <button class="delete-btn" onclick="adminExcluirComentario(${comment.id}, ${comment.userId})">Excluir (Admin)</button>
      ` : ''}
    </div>
  `;

  return commentDiv;
}

function editarComentario(commentId) {
  const commentElement = document.querySelector(`[data-comment-id="${commentId}"]`);
  const commentTextElement = commentElement.querySelector('.comment-text');
  const currentText = commentTextElement.textContent;

  const newText = prompt('Editar comentário:', currentText);
  if (newText && newText.trim() !== currentText) {
    const result = dataManager.atualizarComentario(currentUser.id, animeId, commentId, newText.trim());
    if (result) {
      carregarComentarios();
    } else {
      alert('Erro ao editar comentário');
    }
  }
}

function excluirComentario(commentId, userId) {
  if (confirm('Tem certeza que deseja excluir este comentário?')) {
    const result = dataManager.excluirComentario(userId, animeId, commentId);
    if (result) {
      carregarComentarios();
    } else {
      alert('Erro ao excluir comentário');
    }
  }
}

function adminExcluirComentario(commentId, userId) {
  if (confirm('Tem certeza que deseja excluir este comentário? (Ação de administrador)')) {
    const result = dataManager.adminExcluirComentario(userId, animeId, commentId);
    if (result) {
      carregarComentarios();
    } else {
      alert('Erro ao excluir comentário');
    }
  }
}
