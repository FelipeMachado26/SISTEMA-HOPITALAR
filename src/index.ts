import 'dotenv/config'

import express from 'express'
import rotas from './rotas.js'
import { conexao } from './modelos/conexao.js'
import cors from 'cors';



const app = express()

app.use(express.json())

app.use(cors());

app.use(rotas)


app.listen(process.env.PORT || 3000, () =>{
    console.log('Servidor inicializado')
})


