// Sistema de autenticação para AnimeList
class AuthSystem {
  constructor() {
    this.dataManager = dataManager;
  }

  // Registrar novo usuário
  registrar(userData) {
    const { username, email, password, confirmPassword } = userData;

    // Validações
    if (!username || !email || !password || !confirmPassword) {
      throw new Error('Todos os campos são obrigatórios');
    }

    if (password !== confirmPassword) {
      throw new Error('As senhas não coincidem');
    }

    if (password.length < 6) {
      throw new Error('A senha deve ter pelo menos 6 caracteres');
    }

    if (!this.emailValido(email)) {
      throw new Error('Email inválido');
    }

    // Verificar se usuário já existe
    const existingUser = this.dataManager.obterUsuarioPorEmail(email);
    if (existingUser) {
      throw new Error('Usuário já existe com este email');
    }

    // Criar usuário
    const newUser = this.dataManager.criarUsuario({
      username,
      email,
      password // Em produção, usar hash
    });

    // Criar listas padrão para o usuário
    this.criarListasPadrao(newUser.id);

    return newUser;
  }

  // Login do usuário
  entrar(email, password) {
    if (!email || !password) {
      throw new Error('Email e senha são obrigatórios');
    }

    const user = this.dataManager.obterUsuarioPorEmail(email);
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    if (user.password !== password) { // Em produção, comparar hash
      throw new Error('Senha incorreta');
    }

    // Definir usuário atual
    this.dataManager.definirUsuarioAtual(user);
    return user;
  }

  // Logout
  sair() {
    this.dataManager.sair();
  }

  // Verificar se usuário está logado
  estaLogado() {
    return this.dataManager.obterUsuarioAtual() !== null;
  }

  // Obter usuário atual
  obterUsuarioAtual() {
    return this.dataManager.obterUsuarioAtual();
  }

  // Verificar se usuário é admin
  eAdmin() {
    const user = this.obterUsuarioAtual();
    return user && user.role === 'admin';
  }

  // Validar email
  emailValido(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Criar listas padrão para novo usuário
  criarListasPadrao(userId) {
    const defaultLists = [
      'Assistindo',
      'Completados',
      'Planejo Assistir',
      'Pausados',
      'Abandonados'
    ];

    defaultLists.forEach(listName => {
      this.dataManager.criarListaUsuario(userId, listName);
    });
  }

  // Atualizar perfil do usuário
  atualizarPerfil(userData) {
    const currentUser = this.obterUsuarioAtual();
    if (!currentUser) {
      throw new Error('Usuário não está logado');
    }

    const updatedUser = this.dataManager.atualizarUsuario(currentUser.id, userData);
    if (updatedUser) {
      this.dataManager.definirUsuarioAtual(updatedUser);
    }
    return updatedUser;
  }

  // Alterar senha
  alterarSenha(currentPassword, newPassword, confirmNewPassword) {
    const user = this.obterUsuarioAtual();
    if (!user) {
      throw new Error('Usuário não está logado');
    }

    if (user.password !== currentPassword) {
      throw new Error('Senha atual incorreta');
    }

    if (newPassword !== confirmNewPassword) {
      throw new Error('As novas senhas não coincidem');
    }

    if (newPassword.length < 6) {
      throw new Error('A nova senha deve ter pelo menos 6 caracteres');
    }

    const updatedUser = this.dataManager.atualizarUsuario(user.id, { password: newPassword });
    if (updatedUser) {
      this.dataManager.definirUsuarioAtual(updatedUser);
    }
    return updatedUser;
  }

  // Verificar se precisa redirecionar para login
  exigirAutenticacao() {
    if (!this.estaLogado()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  // Verificar se precisa de permissões de admin
  exigirAdmin() {
    if (!this.exigirAutenticacao()) {
      return false;
    }

    if (!this.eAdmin()) {
      alert('Acesso negado. Apenas administradores podem acessar esta página.');
      window.location.href = 'anime-pagprincipal.html';
      return false;
    }
    return true;
  }

  // Promover usuário para admin (apenas para desenvolvimento)
  promoverParaAdmin(userId) {
    const currentUser = this.obterUsuarioAtual();
    if (!currentUser || currentUser.role !== 'admin') {
      throw new Error('Apenas administradores podem promover usuários');
    }

    const updatedUser = this.dataManager.atualizarUsuario(userId, { role: 'admin' });
    return updatedUser;
  }

  // Rebaixar admin para usuário comum
  rebaixarDeAdmin(userId) {
    const currentUser = this.obterUsuarioAtual();
    if (!currentUser || currentUser.role !== 'admin') {
      throw new Error('Apenas administradores podem rebaixar usuários');
    }

    if (currentUser.id === userId) {
      throw new Error('Você não pode rebaixar a si mesmo');
    }

    const updatedUser = this.dataManager.atualizarUsuario(userId, { role: 'user' });
    return updatedUser;
  }

  // Deletar conta de usuário
  excluirConta(password) {
    const user = this.obterUsuarioAtual();
    if (!user) {
      throw new Error('Usuário não está logado');
    }

    if (user.password !== password) {
      throw new Error('Senha incorreta');
    }

    this.dataManager.excluirUsuario(user.id);
    this.sair();
    return true;
  }

  // Inicializar usuário admin padrão (apenas para desenvolvimento)
  inicializarAdminPadrao() {
    const adminEmail = 'admin@animelist.com';
    const existingAdmin = this.dataManager.obterUsuarioPorEmail(adminEmail);

    if (!existingAdmin) {
      const adminUser = this.dataManager.criarUsuario({
        username: 'Admin',
        email: adminEmail,
        password: 'admin123'
      });

      this.dataManager.atualizarUsuario(adminUser.id, { role: 'admin' });
      this.criarListasPadrao(adminUser.id);

      console.log('Usuário admin padrão criado:', adminEmail, 'senha: admin123');
    }

    // Criar usuário de teste também
    const testEmail = 'teste@teste.com';
    const existingTest = this.dataManager.obterUsuarioPorEmail(testEmail);

    if (!existingTest) {
      const testUser = this.dataManager.criarUsuario({
        username: 'Teste',
        email: testEmail,
        password: '123456'
      });

      this.criarListasPadrao(testUser.id);

      // Adicionar algumas avaliações e curtidas de teste
      this.adicionarDadosTeste(testUser.id);

      console.log('Usuário de teste criado:', testEmail, 'senha: 123456');
    }
  }

  // Adicionar dados de teste para facilitar os testes de filtros
  adicionarDadosTeste(userId) {
    // Adicionar algumas avaliações
    this.dataManager.avaliarAnime(userId, 1, 5); // Attack on Titan - 5 estrelas
    this.dataManager.avaliarAnime(userId, 13, 4); // Demon Slayer - 4 estrelas
    this.dataManager.avaliarAnime(userId, 18, 5); // Jujutsu Kaisen - 5 estrelas
    this.dataManager.avaliarAnime(userId, 22, 3); // One Piece - 3 estrelas

    // Adicionar algumas curtidas
    this.dataManager.definirCurtidaAnime(userId, 1, true); // Gostou de Attack on Titan
    this.dataManager.definirCurtidaAnime(userId, 13, true); // Gostou de Demon Slayer
    this.dataManager.definirCurtidaAnime(userId, 18, true); // Gostou de Jujutsu Kaisen
    this.dataManager.definirCurtidaAnime(userId, 22, false); // Não gostou de One Piece
    this.dataManager.definirCurtidaAnime(userId, 5, false); // Não gostou de My Hero Academia

    console.log('Dados de teste adicionados para usuário:', userId);
  }
}

// Instância global do sistema de autenticação
const authSystem = new AuthSystem();

// Inicializar admin padrão quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
  authSystem.inicializarAdminPadrao();
});
