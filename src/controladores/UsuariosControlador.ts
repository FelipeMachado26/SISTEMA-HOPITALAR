  
 import { json, type Request, type Response } from "express";
import type usuarios from "../modelos/usuarios.js";
import { conexao } from "../modelos/conexao.js";

 export default class UsuarioControlador{


    async cadastrar (req:Request, res:Response){

 const{nome , email,senha, matricula,perfil} = req.body as usuarios
    
 
     try {
 
         if(!nome ||!email || !senha  || !matricula  || !perfil){
           return res.status(400).json({
             message:"Os dados são obrigatórios"
          })
        }
 
 
        const query  = ` insert into usuarios (nome,email,senha,perfil, matricula) values ($1, $2,$3,$4,$5) returning *`;
 
        const Resposta = await conexao.query(query, [
            nome , 
            email,
            senha, 
            perfil,
            matricula
            
            ])
        
        return res.status(201).json(Resposta.rows[0])
       
     } catch (error) {
         const erro = error as Error;
         return res.status(500).json(erro.message)
       
     }}

     // Método de Login integrado com a tela

     async login (req:Request, res:Response){
        const{email,senha,perfil}= req.body;

        if(!email|| !senha || !perfil){
            return res.status(400).json({
                sucesso:false,
                mensagem: "Email, senha e perfil são obrigatorios"
            });
        }

        try {
            const query = 'SELECT id, nome, email, perfil FROM usuarios WHERE email = $1 AND senha = $2 AND perfil = $3';
            const resultado = await conexao.query(query,[email,senha,perfil]);

            if(resultado.rows.length === 0 ){
                return res.status(401).json({
                    sucesso:false,
                    mensagem :"Credenciais inválidas para o perfil selecionado"
                })
            }

            const usuario = resultado.rows[0]
             return res.status(200).json({
                sucesso:true,
                mensagem: "Login realizado com sucesso!",
                usuario:usuario
             })
        } catch (error) {
            const erro = error as Error;
            return res.status(500).json({ 
        sucesso: false, 
        mensagem: erro.message 
         });


            
        }

     }
    }





  