import { Router} from 'express'
import MedicoControlador from './controladores/Medicoscontrolador.js'
import { conexao } from './modelos/conexao.js'
import UsuarioControlador from './controladores/UsuariosControlador.js'
import pacienteControlador from './controladores/Pacientescontrolador.js'
import agendaControlador from './controladores/AgendaControlador.js'

const rotas  = Router()

const medicoControlador = new MedicoControlador ()

rotas.get('/medicos',  medicoControlador.listar )

rotas.get('/medicos/:crm', medicoControlador.detalhar)

rotas.post('/medicos' ,medicoControlador.cadastrar)

rotas.patch('/medicos/:crm' , medicoControlador.atualizar)


const usuarioControlado =  new UsuarioControlador()

rotas.post('/usuario', usuarioControlado.cadastrar )

rotas.post('/login' , usuarioControlado.login)


const pecientesControlador = new pacienteControlador ( )

rotas.post('/pacientes', pecientesControlador.cadastrar)

rotas.get('/pacientes', pecientesControlador.listar)




export default rotas