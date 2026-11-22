

document.addEventListener('DOMContentLoaded',() =>{
    const campoEmail = document.getElementById('campo-email');
    const campoSenha = document.getElementById('campo-senha');
    const opcaoEmpresa = document.getElementById('opcao-empresa');
    const opcaoMedico = document.getElementById('opcao-medico');
    const formularioLogin = document.getElementById('formulario-login')
    const botaoSubmeter = document.getElementById('botao-submeter');


    //Variável para controlar se o usuário marcou uma das opções
    let perfilSelecionado = null;   // Controla se o botão foi marcado

    // Ação ao clicar no botão "Usuário Empresa"

    if(opcaoEmpresa){

           opcaoEmpresa.addEventListener('click', () =>{
        opcaoEmpresa.classList.add('ativo');
        opcaoMedico.classList.remove('ativo');
        perfilSelecionado = 'empresa';
        campoEmail.value='empresa@medcenter.com';
        campoSenha.value = '123456';
    });
    }
 

    // Ação ao clicar no botão "Usuário Médico"

    if(opcaoMedico){

        opcaoMedico.addEventListener('click', () =>{
        opcaoMedico.classList.add('ativo');
        opcaoEmpresa.classList.remove('ativo');
        perfilSelecionado = 'medico';
        campoEmail.value = 'medico';
        campoSenha.value = '123456';
    })
    }



    // Validação e Envio do Formulário
    formularioLogin.addEventListener('submit', async (evento) =>{

      evento.preventDefault();
      
      if(!perfilSelecionado){
        alert('Por favor , selecione uma das opções acima ("Usuário Empresa" ou "Usuário Médico") antes de entrar. ');
        return;
      }

      const email = campoEmail.value.trim();
      const senha = campoSenha.value.trim();

      botaoSubmeter.disabled = true;
      botaoSubmeter.textContent = 'Autenticando...';

      // Comunicação com  back-end Node.js

      try {
        const resposta = await fetch('http://localhost:3000/login',{
            method:'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({email,senha, perfil:perfilSelecionado})
        });

        const dados = await resposta.json();

        if (resposta.ok && dados.sucesso){
            localStorage.setItem('usuario_medcenter', JSON.stringify(dados.usuario));
            
            alert(`Login realizado com sucesso! Bem-vindo ao Med Center,, ${dados.usuario.nome}!.`)
      
            
            // Redirecionamento baseado estritamente na escolha e no perfil

            if(perfilSelecionado === 'empresa'){

                // Direciona para a central de agendamentos / cadastros da empresa
                window.location.href = 'login-usuario-empresa.html';
                }else if (perfilSelecionado === 'medico'){

                    // Direciona exclusivamente para o painel médico
                
                window.location.href = 'painel-medico.html';
                }
    
        } else {
            alert(dados.mensagem || 'E-mail ou senha incorretos.')
        }

      } catch (error) {
        console.error('Erro na conexão com o servidor:',erro);
        alert('Não foi possível conectar ao back-end. Verifique se o servidor Node.js está rodando.');
        
    } finally{
        botaoSubmeter = false;
        botaoSubmeter.textContent = 'Entrar'
        }
    });
});