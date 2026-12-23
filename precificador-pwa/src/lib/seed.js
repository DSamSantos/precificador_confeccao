/**
 * Seed data for initial database population
 * Run once when all stores are empty
 */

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

  for (const tipo of tipos) {
    for (const tamanho of tamanhosNomes) {
      let horas, fator, dificuldade;
      if (tipo === 'Ração') {
        horas = 2.5; fator = 1.0; dificuldade = 'facil';
      } else if (tipo === 'Festa') {
        horas = 5; fator = 1.4; dificuldade = 'medio';
      } else { // Santo
        horas = 8; fator = 1.8; dificuldade = 'alto';
      }
      // Ajuste por tamanho
      const tamanhoMult = { PP: 0.8, P: 0.9, M: 1.0, G: 1.1, GG: 1.2 }[tamanho] || 1.0;
      padroes.push({
        tipo, tamanho,
        horas: Math.round(horas * tamanhoMult * 10) / 10,
        fator: Math.round(fator * tamanhoMult * 100) / 100,
        dificuldade,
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