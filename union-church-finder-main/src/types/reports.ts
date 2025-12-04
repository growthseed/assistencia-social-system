export interface StatisticalReport {
  id?: string;
  church: string;
  state: string;
  reportDate: string;
  
  // Atividades
  numAtendimentos: number;
  numVisitas: number;
  numDistribuicoes: number;
  
  // Saúde
  numEncaminhamentos: number;
  numTratamentosOdonto: number;
  numAferPressao: number;
  numGlicemia: number;
  numCurativosSimples: number;
  numCuidadosEnfermagem: number;
  numOrientacoesSaude: number;
  
  // Documentação Social
  numCPF: number;
  numRG: number;
  numCertidaoNascimento: number;
  numCertidaoCasamento: number;
  numCartaoSUS: number;
  numCartaoVacina: number;
  numCTPS: number;
  numTituloEleitor: number;
  numNIS: number;
  
  // Educação
  numMatriculasEscola: number;
  numInscrProjetosSociais: number;
  numAlunosReforcoEscolar: number;
  numEducacaoInfantil: number;
  
  // Orientação Social
  numOrientacaoJuridica: number;
  numOrientacaoPsicologica: number;
  numOrientacaoAssistenteSocial: number;
  numOrientacaoAdministrativa: number;
  
  // Voluntários e Diretoria
  numVoluntarios: number;
  numMembrosPresentes: number;
  
  observations?: string;
  createdAt?: string;
}

export interface FinancialReport {
  id?: string;
  church: string;
  state: string;
  reportDate: string;
  
  // Receitas
  receitaDizimos: number;
  receitaOfertas: number;
  receitaEventos: number;
  receitaDoacoes: number;
  receitaOutras: number;
  
  // Despesas
  despesaAluguel: number;
  despesaAgua: number;
  despesaEnergia: number;
  despesaTelefone: number;
  despesaMaterial: number;
  despesaAlimentos: number;
  despesaTransporte: number;
  despesaPessoal: number;
  despesaOutras: number;
  
  totalReceitas?: number;
  totalDespesas?: number;
  saldo?: number;
  
  observations?: string;
  createdAt?: string;
}
