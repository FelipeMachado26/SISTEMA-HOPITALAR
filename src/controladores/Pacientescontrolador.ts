import type { Request, Response } from "express";
import { conexao } from "../modelos/conexao.js";
import type Medicos from "../modelos/medicos.js";
import type Pacientes from "../modelos/pacientes.js";




export default class pacienteControlador{

    async listar (req:Request, res:Response){
        
        const query = 'select * from pacientes'

        try {
             const resposta = await conexao.query(query)
             return res.json(resposta.rows)
            
        } catch (error) {
            const erro = error as Error
            return res.status(400).json(erro.message)   
        }
    }

    async cadastrar (req:Request , res: Response){

        const{nome, idade, telefone, email, cep, rua, municipio, estado, nacionalidade } = req.body as Pacientes

        const query  = `
      insert into pacientes (nome, idade, telefone, email, cep, rua, municipio, estado, nacionalidade) 
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
      returning *
    `



          try {
            const resposta = await conexao.query(query,[
        nome, 
        idade, 
        telefone, 
        email, 
        cep, 
        rua, 
        municipio, 
        estado, 
        nacionalidade
      ]);
           return res.status(201).json({ 
        sucesso: true, 
        mensagem: "Paciente cadastrado com sucesso!", 
        paciente: resposta.rows[0] 
      });
            
        } catch (error) {

            const erro = error as Error
            return res.status(400).json(erro.message)   
            
        }
    }

      



}