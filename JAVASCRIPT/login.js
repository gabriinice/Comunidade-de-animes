document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const formData = new FormData(e.target);
  const email = e.target.querySelector('input[type="email"]').value;
  const password = e.target.querySelector('input[type="password"]').value;

  try {
    const user = authSystem.entrar(email, password);
    alert(`Bem-vindo, ${user.username}!`);

    // Redirecionar baseado no tipo de usuário
    if (user.role === 'admin') {
      window.location.href = 'painel-administrador.html';
    } else {
      window.location.href = 'anime-pagprincipal.html';
    }
  } catch (error) {
    alert('Erro no login: ' + error.message);
  }
});

// Verificar se usuário já está logado
document.addEventListener('DOMContentLoaded', function() {
  if (authSystem.estaLogado()) {
    const user = authSystem.obterUsuarioAtual();
    if (user.role === 'admin') {
      window.location.href = 'painel-administrador.html';
    } else {
      window.location.href = 'anime-pagprincipal.html';
    }
  }
});
