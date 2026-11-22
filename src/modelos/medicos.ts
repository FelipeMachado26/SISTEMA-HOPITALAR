

export type TMedicos = {
    nome: string
    especialidade: string
    crm:number
 }


export default class Medicos {
    nome: string
    especialidade: string
    crm: number

    constructor(medicos: TMedicos){
        this.nome = medicos.nome
        this.especialidade =  medicos.especialidade
        this.crm = medicos.crm
    }


}

