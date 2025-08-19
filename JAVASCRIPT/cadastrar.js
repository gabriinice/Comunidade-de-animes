document.getElementById("cadastroForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const inputs = document.querySelectorAll("form input");
  const username = inputs[0].value;
  const email = inputs[1].value;
  const password = inputs[2].value;
  const confirmPassword = inputs[3].value;

  try {
    const newUser = authSystem.registrar({
      username,
      email,
      password,
      confirmPassword
    });

    alert("Cadastro realizado com sucesso! Você será redirecionado para fazer login.");
    window.location.href = "login.html";
  } catch (error) {
    alert("Erro no cadastro: " + error.message);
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
