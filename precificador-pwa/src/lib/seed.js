/**
 * Seed data for initial database population
 * Run once when all stores are empty
 */

import { getDificuldadePorFator } from './pricing';

export async function seedDatabase(actions) {
  console.log('[Seed] Populating initial data...');

  // Tipos de Roupa
  await actions.create('tipos', { nome: 'Ração', descricao: 'Roupas mais simples, sem muitos detalhes, geralmente brancas', ativo: true, ordem: 1 });
  await actions.create('tipos', { nome: 'Festa', descricao: 'Roupas mais detalhadas, usam tecidos, acabamentos e detalhes mais rebuscados', ativo: true, ordem: 2 });
  await actions.create('tipos', { nome: 'Santo', descricao: 'Roupa que vestirá o médium que incorpora o santo. Tecidos refinados, sobreposições, acabamentos rebuscados', ativo: true, ordem: 3 });

  // Tamanhos
  const tamanhos = [
    { nome: 'PP', faixaEtaria: 'Bebê', ordem: 1, ativo: true },
    { nome: 'P', faixaEtaria: 'Criança', ordem: 2, ativo: true },
    { nome: 'M', faixaEtaria: 'Criança/Adulto', ordem: 3, ativo: true },
    { nome: 'G', faixaEtaria: 'Adulto', ordem: 4, ativo: true },
    { nome: 'GG', faixaEtaria: 'Adulto', ordem: 5, ativo: true }
  ];
  for (const t of tamanhos) await actions.create('tamanhos', t);

  // Insumos (exemplos)
  const insumos = [
    { nome: 'Tecido Voal 100% algodão', categoria: 'Tecido', unidade: 'm', ativo: true },
    { nome: 'Tecido Crepe', categoria: 'Tecido', unidade: 'm', ativo: true },
    { nome: 'Tecido Linho', categoria: 'Tecido', unidade: 'm', ativo: true },
    { nome: 'Linha de Costura', categoria: 'Linha', unidade: 'un', ativo: true },
    { nome: 'Elástico 2cm', categoria: 'Elástico', unidade: 'm', ativo: true },
    { nome: 'Botões', categoria: 'Aviamento', unidade: 'un', ativo: true },
    { nome: 'Zíper', categoria: 'Aviamento', unidade: 'un', ativo: true },
    { nome: 'Viés', categoria: 'Aviamento', unidade: 'm', ativo: true }
  ];
  for (const i of insumos) await actions.create('insumos', i);

  // Padrões (Tipo x Tamanho -> horas, fator dificuldade)
  const tipos = ['Ração', 'Festa', 'Santo'];
  const tamanhosNomes = ['PP', 'P', 'M', 'G', 'GG'];
  const padroes = [];

  // Fator base por tipo (fonte da dificuldade); não se multiplica pelo tamanho.
  const fatorPorTipo = { 'Ração': 1.0, 'Festa': 1.4, 'Santo': 1.8 };
  // Horas base por tipo (ajustadas pelo tamanho).
  const horasPorTipo = { 'Ração': 2.5, 'Festa': 5, 'Santo': 8 };
  // Ajuste de horas por tamanho (maior peça, mais horas).
  const tamanhoMult = { PP: 0.8, P: 0.9, M: 1.0, G: 1.1, GG: 1.2 };

  for (const tipo of tipos) {
    for (const tamanho of tamanhosNomes) {
      const fator = fatorPorTipo[tipo];
      const horas = Math.round(horasPorTipo[tipo] * (tamanhoMult[tamanho] || 1.0) * 10) / 10;
      padroes.push({
        tipo, tamanho,
        horas,
        fator,
        dificuldade: getDificuldadePorFator(fator),
        ativo: true
      });
    }
  }

  for (const p of padroes) await actions.create('padroes', p);

  // Configurações padrão
  await actions.setConfig('minhaHora', 15);
  await actions.setConfig('regraValorInsumo', 'maior'); // 'maior' | 'ultimo'
  await actions.setConfig('precoMinimoPeca', 0);
  await actions.setConfig('tema', 'auto'); // 'auto' | 'light' | 'dark'
  await actions.setConfig('modoCor', 'auto');

  // Régua de lucro
  await actions.setConfig('regraLucro', JSON.stringify([
    { nivel: 'Fácil', fatorMax: 1.0, margemLucro: 0.30 },
    { nivel: 'Médio', fatorMax: 1.5, margemLucro: 0.40 },
    { nivel: 'Alto', fatorMax: 99, margemLucro: 0.50 }
  ]));

  console.log('[Seed] Initial data populated successfully');
}