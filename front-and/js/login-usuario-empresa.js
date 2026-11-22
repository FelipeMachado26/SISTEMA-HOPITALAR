document.addEventListener('DOMContentLoaded', () => {
  const botaoSair = document.getElementById('botao-sair');
  const linkCadastrarUsuarios = document.getElementById('link-cadastrar-usuarios');

  // Funcionalidade de Logout / Sair do Sistema
  if (botaoSair) {
    botaoSair.addEventListener('click', () => {
      localStorage.removeItem('usuario_medcenter');
      alert('Sessão encerrada com segurança.');
      window.location.href = 'login.html';
    });
  }

  // Ação para o botão de Cadastrar Usuários
  if (linkCadastrarUsuarios) {
    linkCadastrarUsuarios.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Módulo corporativo de cadastro de colaboradores e permissões do sistema Med Center.');
    });
  }
});