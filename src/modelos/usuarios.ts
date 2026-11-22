type Tusuarios = {
    nome: string
    email:string
    senha:number
    matricula: number
    perfil:string
}


export default class usuarios{

    nome:String
    email:string
    senha:number
    perfil:string
    matricula: number 







    constructor(usuarios: Tusuarios){

        this.nome =  usuarios.nome
        this.email = usuarios.email
        this.senha=usuarios.senha
        this.perfil=usuarios.perfil
        this.matricula  = usuarios.matricula

    }

}