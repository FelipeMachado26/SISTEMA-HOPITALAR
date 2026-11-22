import { json, type Request, type Response } from "express";
import Medicos from "../modelos/medicos.js";
import { conexao } from "../modelos/conexao.js";


export default class MedicoControlador{

  async listar   (req:Request,res: Response){

  const query = 'select * from medicos'

  try {
       const Resposta = await conexao.query(query)
     return res.json(Resposta.rows) 
    
  } catch (error) {
    const erro = error as Error
    return res.status(400).json(erro.message)
  }
}





async detalhar ( req:Request, res:Response){

  const {crm} = req.params;

  const query = 'select nome , crm , especialidade from medicos where crm = $1' ;

  try {

    const resposta = await conexao.query(query, [crm ])

    if(resposta.rows.length === 0) {
      return res.status(404).json({
    message: "medico não encontrado"})}

    return  res.json(resposta.rows[0])
    
 } catch (error) {
  const erro = error as Error;
  return res.status(400).json(erro.message)
    
  }}





  async cadastrar ( req:Request, res: Response){

    const{nome , crm , especialidade} = req.body as Medicos
    const query = ' insert into medicos (nome, crm, especialidade) values ($1, $2, $3) returning *'

    try {

        if(!nome || !crm || !especialidade){
          return res.status(400).json({
            message:"O nome , crm e especialidade do medicos são obrigatórios"
         })
       }


       const query  = 'INSERT INTO medicos (nome , crm , especialidade) VALUES ($1, $2 , $3) RETURNING *';

       const Resposta = await conexao.query(query, [nome , crm ,  especialidade ])
       
       return res.status(201).json(Resposta.rows[0])
      
    } catch (error) {
        const erro = error as Error;
        return res.status(500).json(erro.message)
      
    }}


    async atualizar ( req: Request, res: Response){
      const {crm} = req.params
      const {especialidade} = req.body 
      const query = 'Update medicos set especialidade = $1 where crm = $2 returning * '
      
      try {
          const resposta  =  await conexao.query(query, [especialidade,crm])
          
        
              return res.status(201).json(resposta.rows[0])

      } catch (error) {
        const erro = error as Error;
        return res.status(400).json(erro.message)
        
      }

    }

  };





