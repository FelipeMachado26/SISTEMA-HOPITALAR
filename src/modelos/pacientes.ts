type TPacientes = {
    nome: string
    idade: number
    cpf: number
    telefone: number
    email:string
    cep:number
    rua: string
    bairro: string
    casa: number
    municipio: string
    estado:string
    nacionalidade:string
    
}

export default class Pacientes{
    nome: string
    idade: number
    cpf: number
    telefone: number
    email:string
    cep:number
    rua: string
    bairro: string
    casa: number
    municipio: string
    estado:string
    nacionalidade:string
   
    constructor(pacientes: TPacientes){

    this.nome = pacientes.nome
    this.idade = pacientes.idade
    this.cpf = pacientes.cpf
    this.telefone = pacientes.telefone
    this.email = pacientes.email
    this.rua = pacientes.rua
    this.cep = pacientes.cep
    this.bairro= pacientes.bairro
    this.casa = pacientes.casa
    this.municipio = pacientes.municipio
    this.estado =  pacientes.estado
    this.nacionalidade = pacientes.nacionalidade


    }

  
}



