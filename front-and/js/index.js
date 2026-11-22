// ============================================================================
// ETAPA 1: Garantir que o script só roda depois que todo o HTML foi lido
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {  

// Pegando as referencias dos campos 
const formMedico = document.getElementById('form-medico');
const inpuNome = document.getElementById('medico-nome');
const selectEspecialidade = document.getElementById('medico-especialidade');
const inputCrm = document.getElementById('medico-crm');
const tabelaCorpo = document.getElementById('tabela-medicos-corpo');
const btnSalvar = document.getElementById('btn-cadastrar-medico')


// Function para buscar dados no banco de dados POSTGRES

// e inserir na Tbody 

async function buscarEMostrarMedicos(){
    try {

        // mensagem temporaria para avisar o usuario que a 
        //requisição esta em andamento 

        tabelaCorpo.innerHTML = '<tr><td colspan = "4" class="text-center"> Carregando Médico</td></tr>'
        
        //fazendo uma requisição para o meu servidor
        const response = await api.get('/medicos');
        const medicos = response.data;

        // se a tabela de banco de dados estiver vazia
        if(medicos.length === 0){

            tabelaCorpo.innerHTML = '<tr><td colspan="4" class="text-center">Nenhum médico cadastrado ainda</td><tr> '
        }
    
        //limpando a tabela para inserir os novos dados
        tabelaCorpo.innerHTML = '';

        // varrer o array de medicos recebidos e criar um linhada na tebela
        //para cada um

        medicos.forEach(medico => {

            const linha = document.createElement('tr');

            linha.innerHTML = `
            <td><strong>  ${medico.nome}  </strong></td>   
            <td>  ${medico.especialidade}  <td/> 
            <td><code>  ${medico.crm}  <code><td/>  
            <td class="text-center"> <button class="btn-danger btn-deletar" data-id=" ${medico.id}">
            <i class = "da-regular fa-trash-can"></i> Excluir </button>
            <td/>`;
       
        // inserindo a linha pronta dentro do <tbody>

        tabelaCorpo.appendChild(linha);
       
        });

       

        // ativando os cliques nos botões de exclusão que foram inseridos
       configurarBotoesDeletar()


    } catch (error) {
        console.error('Erro ao buscar medico', error);
    tabelaCorpo.innerHTML =' <tr><td colspan"4" class = "text-center" style="color: red;">Erro ao conectar com o servidor. </td></tr>'
        
    }
}

// Função para deletar medico

function configurarBotoesDeletar(){
    const botoes = document.querySelectorAll('.btn-deletar' );

    botoes.forEach(botao =>{
        botao.addEventListener('click', async () => {
            //pega o id do medico que pegamos do banco e esta no botao
            const idMedico = botao.getAttribute('data-id');

            const confirmou = confirm('Tem Certeza de que deseja remover este médico?')

            if (confirmou) {

                // envia a requisição DELETE para a rota especificia
                try {
                    await api.delete(`/medicos/${idMedico}`);
                    alert('medico removido com sucesso!')

                //   Recarrega a lista para sumir com a linha deletada
                    buscarEMostrarMedicos();
                    
                } catch (error) {
                    console.error('Erro ao deletar:',error);
                    alert('Não foi possivel excluir o medico.');                    
                }                
            }
        });
    });
}

// Captura o envio do Formulario

formMedico.addEventListener('submit', async(evento) =>{
    // Evita que a pagina recarregue ao enviar o fomulario
    evento.preventDefault();

    // pega os valores digitados usando o trim() para apagar os espaços 
    const nome = inpuNome.value.trim();
    const especialidade = selectEspecialidade.value;
    const crm = inputCrm.value.trim();


//Criar um objeto exatamente no formato que o Back-End espera receber no Json
const novoMedico = {
nome: nome,
especialidade: especialidade,
crm:crm
};

try {
    //Bloqueando o botão temporariamente para o usuario nao clicar duas vezes
    btnSalvar.disable = true;
    btnSalvar.innerHTML = '<i class="fa-solid  fa-spinner  fa-spin"></i> Salvando...';

    //enviando os dados para API Node.js via metodo POST
    await api.post('/medicos',novoMedico);

    alert('Medico cadastrado com sucesso!');

    // Limpando todos os campos do formulário para o proximos cadastro
    //formMedico.reset()

    //exbindo o novo medico na tebela
    buscarEMostrarMedicos();
    
} catch (error) {
    console.error('Erro ao salvar médico',error);
    alert('Houve um erro ao tentar salvar no banco de dados.');
}finally{
    // reativando o botão e devovendo o texto original a ele 
    btnSalvar.disable = false;
    btnSalvar.innerHTML = '<i class="fa-solid fa-floppy-disk" ></i> Salvar Médico';
    
};
});

buscarEMostrarMedicos();


});
