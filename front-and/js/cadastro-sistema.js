document.addEventListener('DOMContentLoaded', () => {


  const formulario = document.getElementById('formulario-colaborador');
  const btnSalvar = document.getElementById('btn-salvar');

  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const matricula = document.getElementById('matricula').value.trim();

    // Validação: verifica se tem exatamente 5 dígitos numéricos
    if (!/^\d{5}$/.test(matricula)) {
      alert('A matrícula deve conter exatamente 5 números.');
      return;
    }

    const perfilSelecionado = document.querySelector('input[name="perfil"]:checked');

    const novoUsuario = {
      nome: document.getElementById('nome').value.trim(),
      matricula: matricula,
      email: document.getElementById('email').value.trim(),
      senha: document.getElementById('senha').value.trim(),
      perfil: perfilSelecionado ? perfilSelecionado.value : 'colaborador'
    };

    if (btnSalvar) {
      btnSalvar.disabled = true;
      btnSalvar.textContent = 'Salvando...';
    }

    try {
      const resposta = await axios.post('http://localhost:3000/usuario', novoUsuario);

      if (resposta.status === 201 || resposta.data.sucesso) {
        alert('Usuário cadastrado com sucesso!');
        formulario.reset();
      } else {
        alert(resposta.data.mensagem || 'Erro ao cadastrar usuário.');
      }
    } catch (erro) {
      console.error('Erro na requisição:', erro);
      alert('Não foi possível conectar ao servidor Node.js.');
    } finally {
      if (btnSalvar) {
        btnSalvar.disabled = false;
        btnSalvar.textContent = 'Salvar Cadastro do Colaborador';
      }
    }
  });
});