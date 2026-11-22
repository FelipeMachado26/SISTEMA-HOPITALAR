document.addEventListener('DOMContentLoaded', () => {
  const inputCep = document.getElementById('cep');
  const inputRua = document.getElementById('rua');
  const inputMunicipio = document.getElementById('municipio');
  const inputEstado = document.getElementById('estado');
  const formulario = document.getElementById('formulario-paciente');
  const btnSalvar = document.getElementById('btn-salvar');

  // 1. Busca automática de CEP assim que digitar os 8 dígitos
  inputCep.addEventListener('input', async () => {
    const cepLimpo = inputCep.value.replace(/\D/g, '');

    if (cepLimpo.length === 8) {
      try {
        inputRua.value = 'Buscando endereço...';
        inputMunicipio.value = '...';
        inputEstado.value = '...';

        const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        const dados = await resposta.json();

        if (!dados.erro) {
          inputRua.value = dados.logradouro || '';
          inputMunicipio.value = dados.localidade || '';
          inputEstado.value = dados.uf || '';
        } else {
          alert('CEP não encontrado.');
          inputRua.value = '';
          inputMunicipio.value = '';
          inputEstado.value = '';
        }
      } catch (erro) {
        console.error('Erro ao buscar CEP:', erro);
        alert('Erro ao consultar o CEP.');
        inputRua.value = '';
        inputMunicipio.value = '';
        inputEstado.value = '';
      }
    }
  });

  // 2. Envio dos dados para o Back-End salvar no PostgreSQL
  formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Remove caracteres não numéricos do telefone para evitar erro no banco
    const telefoneLimpo = document.getElementById('telefone').value.replace(/\D/g, '');

    const novoPaciente = {
      nome: document.getElementById('nome').value.trim(),
      idade: parseInt(document.getElementById('idade').value) || 0,
      telefone: telefoneLimpo,
      email: document.getElementById('email').value.trim(),
      cep: inputCep.value.trim(),
      rua: inputRua.value.trim(),
      municipio: inputMunicipio.value.trim(),
      estado: inputEstado.value.trim(),
      nacionalidade: document.getElementById('nacionalidade').value.trim()
    };

    if (btnSalvar) {
      btnSalvar.disabled = true;
      btnSalvar.textContent = 'Salvando...';
    }

    try {
      const resposta = await fetch('http://localhost:3000/pacientes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(novoPaciente)
      });

      const resultado = await resposta.json();

      if (resposta.ok) {
        alert('Paciente cadastrado com sucesso!');
        formulario.reset();
      } else {
        alert(resultado.mensagem || 'Erro ao cadastrar paciente no banco.');
      }
    } catch (erro) {
      console.error('Erro na conexão com o servidor:', erro);
      alert('Não foi possível conectar ao servidor Node.js.');
    } finally {
      if (btnSalvar) {
        btnSalvar.disabled = false;
        btnSalvar.textContent = 'Salvar Cadastro do Paciente';
      }
    }
  });
});