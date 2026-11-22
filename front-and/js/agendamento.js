/**
 * SISTEMA MED CENTER - SCRIPT DE AGENDAMENTO DE CONSULTAS
 * Responsável por gerenciar a navegação entre especialidades,
 * renderizar o calendário, carregar os horários do banco via Axios
 * e processar as reservas de consultas.
 */

// Instância base do Axios configurada para a porta padrão da API Node.js
const api = axios.create({
    baseUrl: 'http://localhost:3000'
});

document.addEventListener('DOMContentLoaded',( ) =>{

    carregarMedicosCadastrados();

    // 1. SELEÇÃO DE ELEMENTOS DO DOM (DOCUMENT OBJECT MODEL)
    const secaoEspecialidades = document.getElementById('secao-especialidades');
    const secaoAgenda = document.getElementById('secao-agenda');
    const botaoVoltarInicio = document.getElementById('botao-voltar-inicio');
    const tituloCabecalhoAgendaH1 = document.getElementById('titulo-cabecalho-agenda');
    const caminhoEspecialidadeSpan = document.getElementById('caminho-especialidade');
    const containerDiasCalendario = document.getElementById('container-dias-calendario');
    const tituloMesCalendario = document.querySelector('.titulo-mes-calendario');

    // Variáveis de estado global da aplicação
    let medicoSelecionadoId = null ; // ID padrão do médico
    let dataSelecionada = '2026-08-17'; // Data padrão inicial formatada (AAAA-MM-DD)
    
    // 1. Carrega os médicos cadastrados no banco ao abrir a página
     carregarMedicosDoBanco();

     

     async function carregarMedicosDoBanco() {
    try {
      const resposta = await api.get('/medicos');
      const medicos = resposta.rows || resposta.data; // Compatível com o retorno do Postgres

      const cartoesEspec = document.querySelectorAll('.cartao-especialidade');
      
      cartoesEspec.forEach(cartao => {
        cartao.addEventListener('click', async () => {
          const especialidadeDesejada = cartao.getAttribute('data-especialidade');
          
          // Filtra o médico correspondente à especialidade clicada
          const medicoEncontrado = medicos.find(m => 
            m.especialidade.toLowerCase() === especialidadeDesejada.toLowerCase()
          );

          if (!medicoEncontrado) {
            alert(`Nenhum médico cadastrado para a especialidade de ${especialidadeDesejada}.`);
            return;
          }

          medicoSelecionadoId = medicoEncontrado.id;

          // Atualiza os textos da interface da agenda
          tituloCabecalhoAgenda.textContent = `AGENDA DE ${especialidadeDesejada.toUpperCase()} - DR. ${medicoEncontrado.nome}`;
          caminhoEspecialidadeSpan.textContent = especialidadeDesejada;
          caminhoMedico.textContent = `Dr. ${medicoEncontrado.nome}`;

          // Atualiza os dados do perfil do médico na tela
          document.querySelector('.medico-especialidade').textContent = medicoEncontrado.especialidade;
          document.querySelector('.medico-crm').textContent = `Crm ${medicoEncontrado.crm}`;

          // Transição de telas (Esconde especialidades e mostra a agenda)
          secaoEspecialidades.classList.remove('ativa');
          secaoAgenda.classList.add('ativa');

          // Renderiza o calendário mensal e busca horários
          renderizarCalendario();
          await carregarHorarioDoBanco(medicoSelecionadoId, dataSelecionada);
        });
      });
    } catch (erro) {
      console.error("Erro ao carregar médicos do banco:", erro);
    }
  }

  // 2. Botão Voltar para a seleção de especialidades
  if (botaoVoltarInicio) {
    botaoVoltarInicio.addEventListener('click', (evento) => {
      evento.preventDefault();
      secaoAgenda.classList.remove('ativa');
      secaoEspecialidades.classList.add('ativa');
    });
  }


// 2. Botão Voltar para a seleção de especialidades
  if (botaoVoltarInicio) {
    botaoVoltarInicio.addEventListener('click', (evento) => {
      evento.preventDefault();
      secaoAgenda.classList.remove('ativa');
      secaoEspecialidades.classList.add('ativa');
    });
  }

  // 3. Renderização Dinâmica do Calendário Mensal
  function renderizarCalendario() {
    containerDiasCalendario.innerHTML = '';

    // Loop para gerar os dias do mês (ex: 31 dias de agosto)
    for (let dia = 1; dia <= 31; dia++) {
      const elementoDia = document.createElement('div');
      const diaFormatado = String(dia).padStart(2, '0');
      const dataAtualStr = `2026-08-${diaFormatado}`;

      elementoDia.className = `celula-dia ${dataAtualStr === dataSelecionada ? 'ativa' : ''}`;
      elementoDia.textContent = dia;

      // Evento de clique em um dia específico do mês
      elementoDia.addEventListener('click', async () => {
        document.querySelectorAll('.celula-dia').forEach(celula => celula.classList.remove('ativa'));
        elementoDia.classList.add('ativa');

        dataSelecionada = dataAtualStr;
        
        // Busca no banco os horários ocupados/livres para este médico nesta data
        await carregarHorarioDoBanco(medicoSelecionadoId, dataSelecionada);
      });

      containerDiasCalendario.appendChild(elementoDia);
    }
  }

  // 4. Consulta de Disponibilidade e Agendamento no Banco de Dados
  async function carregarHorarioDoBanco(medicoId, data) {
    try {
      const resposta = await api.get(`/agenda?medicoId=${medicoId}&data=${data}`);
      const agendamentosOcupados = resposta.data || [];

      // Mapeia os horários da interface
      const elementosHorario = document.querySelectorAll('.item-horario');

      elementosHorario.forEach(item => {
        const textoHorario = item.querySelector('.texto-horario').textContent.trim();
        const botaoAcao = item.querySelector('.botao-acao');
        const textoStatus = item.querySelector('.texto-status');

        // Verifica se este horário já está ocupado no banco para este médico e data
        const ocupado = agendamentosOcupados.find(a => a.horario === textoHorario && a.status === 'ocupado');

        if (ocupado) {
          item.className = 'item-horario ocupado';
          textoStatus.textContent = 'Ocupado';
          botaoAcao.textContent = 'Indisponível';
          botaoAcao.disabled = true;
          botaoAcao.onclick = null;
        } else {
          item.className = 'item-horario disponivel';
          textoStatus.textContent = 'Livre';
          botaoAcao.textContent = 'Agendar';
          botaoAcao.disabled = false;
          botaoAcao.onclick = () => realizarAgendamento(medicoId, data, textoHorario);
        }
      });
    } catch (erro) {
      console.error("Erro ao carregar horários da agenda:", erro);
    }
  }

  // 5. Função para Realizar o Agendamento com Pacientes Cadastrados
  async function realizarAgendamento(medicoId, data, horario) {
    try {
      // Busca os pacientes cadastrados no banco para o operador selecionar
      const respostaPacientes = await api.get('/pacientes');
      const pacientes = respostaPacientes.data || [];

      if (pacientes.length === 0) {
        alert("Nenhum paciente cadastrado no sistema. Cadastre um paciente primeiro.");
        window.location.href = 'cadastro-pacientes.html';
        return;
      }

      let lista = "Selecione o número do paciente:\n";
      pacientes.forEach((p, idx) => {
        lista += `${idx + 1} - ${p.nome} (CPF/Email: ${p.email})\n`;
      });

      const escolha = prompt(lista);
      const indice = parseInt(escolha) - 1;

      if (isNaN(indice) || !pacientes[indice]) {
        alert("Seleção inválida.");
        return;
      }

      const pacienteEscolhido = pacientes[indice];

      // Envia o agendamento para o back-end salvar no PostgreSQL
      const respostaAgendamento = await api.post('/agenda', {
        medicoId: medicoId,
        pacienteId: pacienteEscolhido.id,
        data_consulta: data,
        horario: horario
      });

      if (respostaAgendamento.data && respostaAgendamento.data.sucesso) {
        alert(`Consulta agendada com sucesso para ${pacienteEscolhido.nome} em ${data} às ${horario}!`);
        await carregarHorarioDoBanco(medicoId, data); // Atualiza a grade instantaneamente
      }

    } catch (erro) {
      console.error("Erro ao registrar agendamento:", erro);
      alert("Não foi possível concluir o agendamento.");
    }
  }


function renderizarCalendarioMensal() {
  if (!containerDiasCalendario) return;
  
  containerDiasCalendario.innerHTML = '';

  // Exemplo gerando os 31 dias de agosto de 2026
  for (let dia = 1; dia <= 31; dia++) {
    const elementoDia = document.createElement('div');
    const diaFormatado = String(dia).padStart(2, '0');
    const dataAtualStr = `2026-08-${diaFormatado}`;

    elementoDia.className = 'celula-dia';
    elementoDia.textContent = dia;

    // Marca o dia 17 como padrão inicialmente
    if (dia === 17) {
      elementoDia.classList.add('ativa');
    }

    // Evento de clique em qualquer dia do calendário
    elementoDia.addEventListener('click', async () => {
      // Remove a seleção anterior de todos os dias
      document.querySelectorAll('.celula-dia').forEach(celula => {
        celula.classList.remove('ativa');
      });

      // Adiciona a seleção no dia clicado
      elementoDia.classList.add('ativa');

      // Atualiza a variável global de data e busca os horários no banco
      dataSelecionada = dataAtualStr;
      
      if (typeof medicoSelecionadoId !== 'undefined' && medicoSelecionadoId) {
        await carregarHorarioDoBanco(medicoSelecionadoId, dataSelecionada);
      }
    });

    containerDiasCalendario.appendChild(elementoDia);
  }
}

renderizarCalendarioMensal();


  //***********************************mudança************************************************** */

    const cartaoEspecialidades = document.querySelectorAll('.cartao-especialidade')

    cartaoEspecialidades.forEach(cartao=>{
        cartao.addEventListener('click', async () => {

      // Obtém o nome da especialidade através do atributo personalizado 'data-especialidade'
        const nomeEspecialidade = cartao.getAttribute('data-especialidade');
        
     // Atualiza os textos da interface para refletir a especialidade escolhida

            tituloCabecalhoAgendaH1.textContent=` AGENDA DE ${nomeEspecialidade.toLocaleUpperCase()} - DR.RODRIGO `;
            caminhoEspecialidadeSpan.textContent = nomeEspecialidade   

// Realiza a transição de telas: Esconde a lista de especialidades e exibe a agenda
        secaoEspecialidades.classList.remove('ativa');
        secaoAgenda.classList.add('ativa');

        // Faz a primeira busca dos horários disponíveis no banco de dados para a data padrão
        await carregarHorarioDoBanco(medicoSelecionadoId, dataSelecionada)   

        });
       
    });




/**
   * ETAPA 2: NAVEGAÇÃO E RETORNO À TELA INICIAL
   * * Permite que o usuário volte para a seleção de especialidades sem recarregar a página.
   */
   

botaoVoltarInicio.addEventListener('click', (evento) =>{
    evento.preventDefault();// Impede o comportamento padrão do link de navegar para outra URL
    secaoAgenda.classList.remove('ativa');
    secaoAgenda.classList.remove('ativa');
    secaoEspecialidades.classList.add('ativa')
});

/**
   * ETAPA 3: CONSULTA DE DISPONIBILIDADE VIA AXIOS
   * Conecta-se à API Node.js para buscar todos os horários agendados do médico 
   * @param {number} medicoId
    @param {string} data 

   * no dia.
   */
async function carregarMedicosCadastrados() {
    try {
        const resposta = await api.get('/medicos');
        const medicos = resposta.data

        console.log("Estes são os medicos cadastrados no banco", medicos);
        
    } catch (error) {
        console.error("Erro ao tentar carrgegar os medicos",erro);
    }
    
}



async function carregarHorarioDoBanco(medicoId, data) {
    try {
        // Faz requisição GET para a API backend
        const resposta = await api.get(`/agenda?medicoId=${medicoId}&data=${data}`);
        const agendamentosOcupados = resposta.data;

        const elementosHorario = document.querySelector('.item-horario');

        elementosHorario.forEach(item => {
            const textoHorario = item.querySelector('.texto-horario').textContent;
            const botaoAcao = item.querySelector('.botao-acao');
            const textoStatus = item.querySelector('.texto-status');

            const estaOcupado = agendamentosOcupados.some(

                 agendamento => agendamento.horarios === textoHorario && agendamento.status === 'ocupado'
                 
            );

            if(estaOcupado){
                item.className = 'item-horario ocupado';
                textoStatus.textContent = 'Ocupado';
                botaoAcao.textContent = 'Indisponivel';
                botaoAcao.disabled = true;
                botaoAcao.onclick = null
            } else {
                item.className = 'item-horario disponivel'
                textoStatus.textContent = 'Livre';
                botaoAcao.textContent = 'Agendar';
                botaoAcao.disabled = "false";
                botaoAcao.onclick = () => processarAgendamento(medicoId,data,textoHorario);
            }                
        });
    } catch (error) {
        console.error('Erro na requisição Acios aos Careegar os horários:', erro ); 
    }    
}





/**
   * ETAPA 4: PROCESSAMENTO E ENVIO DO AGENDAMENTO (POST)
   * 
   */

async function processarAgendamento(medicoId, data, horario){
    const telefonePaciente = prompt("Informe seu WhatsApp para Receber o Comprovante (Ex: 5521999999999):")
   
    if(!telefonePaciente){
        alert ("É necessario informar o Whatsapp Para concluir o agendamento.");
        return;
    }

    try {

        // 1. Busca os pacientes já cadastrados no banco PostgreSQL

        const respostaPacientes = await api.get('/pacientes');
        const pacientes = respostaPacientes.data

        if(!pacientes || pacientes.length === 0){
            alert("Nenhum paciente cadastrado no sistema. Cadastre o paciente primeiro")
            window.location.href = 'cadastro-pacientes.html'
            return;
        }

        // 2. Cria uma lista simples para seleção

        let listaPacientesTexto =  "Selecione o número do paciente:\n";
        pacientes.forEach((p, index)=>{
            listaPacientesTexto += `${index + 1} - ${p.nome} (CPF: ${p.cpf})\n`
        });

        const escolha = promp(listaPacientesTexto);
        const indice = parseInt(escolha) - 1;

        if(isNaN(indice) || !pacientes[indice]){
            alert('Seleção Inválida');
            return;
        }

        const pacienteSelecionado = pacientes[indice]

        // 3. Envia o agendamento vinculando o ID do médico e o ID do paciente cadastrados

        const respostaAgendamento =  await api.post('/agendas',{
            medicoId: medicoId,
            pacienteId: pacienteSelecionado.id,
            data_consulta: data,
            horario: horario,
            paciente_whatsapp : telefonePaciente,
            status: 'ocupado'
        });

            if(respostaAgendamento.data && respostaAgendamento.data.sucesso){

                  alert('Consulta agendada com sucesso! O comprovante foi enviado no seu WhatsApp.');
                    carregarHorarioDoBanco(medicoId,data); // Atualiza a grade de horários

            }
      

    } catch (error) {
        console.error('Erro ao registrar agendamento:', erro);
        alert('Ocorreu um erro ao tentar agendar sua consulta.');
    }
}

/**
   * ETAPA 5: RENDERIZAÇÃO E INTERAÇÃO DO CALENDÁRIO
   * * Gera os dias do mês dinamicamente e atualiza a agenda ao clicar em qualquer dia.
   */
  function renderCalendar(){
    calendarDaysContainer.innerHTML = '';
   
    // Loop simples para criar 31 dias no calendário do mês
    for (let dia =1 ; dia <= 31 ; dia++){
        const elementoDia = document.createElement('div');

     // Marca o dia 17 como selecionado inicialmente por padrão
        elementoDia.className = `celula-dia ${dia === 17 ? 'active' : ''}`;
        elementoDia.textContent = dia;

        // Evento ao clicar em um dia específico do calendário
        elementoDia.addEventListener('click', () =>{
            // Remove a seleção visual de todos os outros dias

            document.querySelectorAll('.celular-dia').forEach(celula => celula.classList.remove('ativa'))

         // Destaca visualmente o dia clicado
         elementoDia.classList.add('ativa');
         
         // Formata a nova data selecionada com zero à esquerda nos dias menores que 10
         const diaFormatado = String(dia).padStart(2, '0');
         dataSelecionada = `2026-08-${diaFormatado}`;

         // Atualiza a grade de horários com base na nova data escolhida no calendário

         carregarHorarioDoBanco(medicoSelecionadoId,dataSelecionada);
        });

        containerDiasCalendario.appendChild(elementoDia);
    }
  }

    // Inicializa o calendário na abertura da tela

    renderCalendar();


  




});


    