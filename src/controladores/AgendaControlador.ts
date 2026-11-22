import type { Request, Response } from "express";
import { conexao } from "../modelos/conexao.js";

export default class agendaControlador {

  // Retorna os dias do mês em que o médico possui registos de atendimento
  async buscarDiasDisponiveis(req: Request, res: Response) {
    const { medicoId, ano, mes } = req.query;
    try {
      const query = `
        SELECT DISTINCT data_atendimento 
        FROM agendamentos 
        WHERE medico_id = $1 
          AND EXTRACT(YEAR FROM data_atendimento) = $2 
          AND EXTRACT(MONTH FROM data_atendimento) = $3
      `;
      const resposta = await conexao.query(query, [medicoId, ano, mes]);
      return res.json(resposta.rows);
    } catch (erro) {
      const err = erro as Error;
      return res.status(500).json({ mensagem: err.message });
    }
  }

  // Retorna os horários detalhados de um dia específico
  async buscarHorariosDoDia(req: Request, res: Response) {
    const { medicoId, data } = req.query;
    try {
      const query = `
        SELECT id, horario, status 
        FROM agendamentos 
        WHERE medico_id = $1 AND data_atendimento = $2
        ORDER BY horario ASC
      `;
      const resposta = await conexao.query(query, [medicoId, data]);
      return res.json(resposta.rows);
    } catch (erro) {
      const err = erro as Error;
      return res.status(500).json({ mensagem: err.message });
    }
  }

  // Altera o status do horário para ocupado automaticamente ao clicar em agendar
  async ocuparHorario(req: Request, res: Response) {
    const { id } = req.params;
    try {
      const query = `
        UPDATE agendamentos 
        SET status = 'ocupado' 
        WHERE id = $1 
        RETURNING *
      `;
      const resposta = await conexao.query(query, [id]);
      return res.json({ sucesso: true, agendamento: resposta.rows[0] });
    } catch (erro) {
      const err = erro as Error;
      return res.status(500).json({ mensagem: err.message });
    }
  }
}