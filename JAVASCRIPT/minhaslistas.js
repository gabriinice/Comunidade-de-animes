let currentUser = null;
let editingListId = null;

document.addEventListener("DOMContentLoaded", function() {
  // Verificar autenticação
  if (!authSystem.exigirAutenticacao()) {
    return;
  }

  currentUser = authSystem.obterUsuarioAtual();

  // Atualizar interface do usuário
  atualizarInterfaceUsuario();

  // Configurar event listeners
  configurarEventListeners();

  // Carregar listas do usuário
  carregarListasUsuario();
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
  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
      e.preventDefault();
      authSystem.sair();
      window.location.href = 'login.html';
    });
  }

  // Criar nova lista
  const createListBtn = document.getElementById('createListBtn');
  if (createListBtn) {
    createListBtn.addEventListener('click', function() {
      abrirModalLista();
    });
  }

  // Modal
  const modal = document.getElementById('listModal');
  const closeBtn = document.querySelector('.close');
  const cancelBtn = document.getElementById('cancelBtn');

  if (closeBtn) {
    closeBtn.addEventListener('click', function() {
      fecharModalLista();
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', function() {
      fecharModalLista();
    });
  }

  // Fechar modal clicando fora
  window.addEventListener('click', function(event) {
    if (event.target === modal) {
      fecharModalLista();
    }
  });

  // Formulário de lista
  const listForm = document.getElementById('listForm');
  if (listForm) {
    listForm.addEventListener('submit', function(e) {
      e.preventDefault();
      salvarLista();
    });
  }
}

function carregarListasUsuario() {
  const userListsContainer = document.getElementById('userLists');
  const user = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);

  userListsContainer.innerHTML = '';

  if (!user || !user.lists || user.lists.length === 0) {
    userListsContainer.innerHTML = `
      <div class="empty-state">
        <h3>Você ainda não tem listas</h3>
        <p>Crie sua primeira lista para organizar seus animes!</p>
      </div>
    `;
    return;
  }

  user.lists.forEach(list => {
    const listCard = criarCardLista(list);
    userListsContainer.appendChild(listCard);
  });
}

function criarCardLista(list) {
  const card = document.createElement('div');
  card.className = 'list-card';
  card.dataset.listId = list.id;

  // Obter animes da lista
  const animes = list.animes.map(animeEntry => {
    const anime = dataManager.obterAnimePorId(animeEntry.animeId);
    return anime ? { ...anime, status: animeEntry.status } : null;
  }).filter(anime => anime !== null);

  card.innerHTML = `
    <div class="list-header">
      <h3 class="list-title">${list.name}</h3>
      <span class="list-count">${animes.length} animes</span>
    </div>

    <div class="list-actions">
      <button class="edit-list-btn" onclick="editarLista(${list.id})">Editar Nome</button>
      <button class="delete-list-btn" onclick="excluirLista(${list.id})">Excluir Lista</button>
    </div>

    <div class="list-animes">
      ${animes.length === 0 ?
        '<div class="empty-list">Lista vazia</div>' :
        animes.map(anime => criarItemAnime(anime, list.id)).join('')
      }
    </div>
  `;

  return card;
}

function criarItemAnime(anime, listId) {
  return `
    <div class="anime-item">
      <img src="${anime.image}" alt="${anime.title}" />
      <div class="anime-item-info">
        <div class="anime-item-title" onclick="abrirDetalhesAnime(${anime.id})">${anime.title}</div>
        <div class="anime-item-status">Status: ${anime.status}</div>
      </div>
      <button class="remove-anime-btn" onclick="removerAnimeDaLista(${listId}, ${anime.id})">Remover</button>
    </div>
  `;
}

function abrirModalLista(listId = null) {
  const modal = document.getElementById('listModal');
  const modalTitle = document.getElementById('modalTitle');
  const listIdInput = document.getElementById('listId');
  const listNameInput = document.getElementById('listName');

  if (listId) {
    // Editando lista existente
    const user = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);
    const list = user.lists.find(l => l.id === listId);

    modalTitle.textContent = 'Editar Lista';
    listIdInput.value = listId;
    listNameInput.value = list.name;
    editingListId = listId;
  } else {
    // Criando nova lista
    modalTitle.textContent = 'Criar Nova Lista';
    listIdInput.value = '';
    listNameInput.value = '';
    editingListId = null;
  }

  modal.style.display = 'block';
  listNameInput.focus();
}

function fecharModalLista() {
  const modal = document.getElementById('listModal');
  modal.style.display = 'none';
  editingListId = null;

  // Limpar formulário
  document.getElementById('listForm').reset();
}

function salvarLista() {
  const listName = document.getElementById('listName').value.trim();

  if (!listName) {
    alert('Digite um nome para a lista');
    return;
  }

  if (editingListId) {
    // Editar lista existente
    const users = dataManager.obterTodosUsuarios();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    const listIndex = users[userIndex].lists.findIndex(l => l.id === editingListId);

    users[userIndex].lists[listIndex].name = listName;
    localStorage.setItem('users', JSON.stringify(users));

    // Atualizar usuário atual
    currentUser = users[userIndex];
    dataManager.definirUsuarioAtual(currentUser);
  } else {
    // Criar nova lista
    const result = dataManager.criarListaUsuario(currentUser.id, listName);
    if (!result) {
      alert('Erro ao criar lista');
      return;
    }

    // Atualizar usuário atual
    currentUser = dataManager.obterUsuarioAtual();
  }

  fecharModalLista();
  carregarListasUsuario();
}

function editarLista(listId) {
  abrirModalLista(listId);
}

function excluirLista(listId) {
  const user = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);
  const list = user.lists.find(l => l.id === listId);

  if (confirm(`Tem certeza que deseja excluir a lista "${list.name}"? Esta ação não pode ser desfeita.`)) {
    const result = dataManager.excluirListaUsuario(currentUser.id, listId);
    if (result) {
      // Atualizar usuário atual
      currentUser = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);
      dataManager.definirUsuarioAtual(currentUser);
      carregarListasUsuario();
    } else {
      alert('Erro ao excluir lista');
    }
  }
}

function removerAnimeDaLista(listId, animeId) {
  const anime = dataManager.obterAnimePorId(animeId);

  if (confirm(`Remover "${anime.title}" desta lista?`)) {
    const result = dataManager.removerAnimeDaLista(currentUser.id, listId, animeId);
    if (result) {
      // Atualizar usuário atual
      currentUser = dataManager.obterTodosUsuarios().find(u => u.id === currentUser.id);
      dataManager.definirUsuarioAtual(currentUser);
      carregarListasUsuario();
    } else {
      alert('Erro ao remover anime da lista');
    }
  }
}

function abrirDetalhesAnime(animeId) {
  window.location.href = `anime-detalhes.html?id=${animeId}`;
}
