# Objetivo
- Criar uma ferramenta que facilite a precificação de produtos de costura, englobando controle da compra de insumos, definição de mão de obra investida, definição de margem de lucro e padronização dos preços considerando, tipo do produto, materiais investidos, dificuldade de confecção e demais fatores
# Contexto de uso da ferramenta
- Danielle Corrêa é uma costureira autônoma, que produz roupas para os membros da casa de axé que frequento. Além de roupas mais simples, como roupas de ração, ela também costura roupas de festa e de santo. Essa solução visa auxiliá-la no processo de precificação, tendo em vista a diversidade de tipos, materiais e detalhes em seu processo produtivo. 
## Contexto - Ferramentas e Ambiente 
- Nesse mvp, pensei em criamos como planilha. dessa forma as bases de dados ficam disponíveis em segundo plano, permitindo consultas, mas as telas de uso real ( registro de compras, configuração (padronização dos materiais, tipos, tamanhos), precificação  ) ficariam disponíveis ao user e funcionariam como telas de um front end
# Detalhes - Precificação
1. Controle da compra de insumos
	1. Visa mapear o investimento feito nos produtos. Não iremos controlar estoque dos produtos, nesse momento pois não daremos saída nesses produtos. O intuito é controlar os valores por item, e aplicar o maior valor por item, para cada peça produzida. 
2. Padronização das peças ( Roupas )
	1. Tamanho
		1. Utilizar conceitos gerais e conhecidos (Tamanhos: PP, P, M, G, GG, Grupos Etários: Bebê, Criança, Adulto, etc). 
		2. Usaremos o conhecimento técnico da costureira e proprietária, para agregar detalhes, tais como estimativa de insumos e horas de produção, mas gostaria que fizesse a inferência desses e outras dimensões necessárias, que serão utilizadas nessa padronização
	2. Tipo de Roupa
		1. Roupas de ração: Roupas mais simples, sem muitos detalhes, geralmente brancas. 
		2. Roupas de Festa: Roupas mais detalhadas, usam tecidos, acabamentos e detalhes mais rebuscados. 
		3. Roupas de Santo: Roupa que vestirá o médium que incorpora o santo. Geralmente usam tecidos refinados, sobreposições, acabamentos e detalhes mais rebuscados ainda. 
	3. Dificuldade/Tempo de execução
		1. Cada tipo e tamanho de roupa demanda uma dedicação diferente. Por isso, pensei em usar o tamanho e tipo como fatores de multiplicação na montagem do preço base. Considere essa ideia e faça uma proposta adequada para montarmos essa base de dados
3. Formação de Preço
	1. Margem de Lucro
		1. Esse é o item que vai ajudar a costureira a compreender bem o seu valor no processo. Baseado no valor e montante dos itens utilizados, nível de dificuldade e demais fatores, precisamos montar regra e régua de definição desse valor, que entrará na montagem do preço final
	2. Preço base e Preço sugerido
		1. Preço base: Fruto do cálculo dos insumos, nível de dificuldade e margem de lucro somados
		2. Preço sugerido: Preço base + Margem extra
			1. Margem extra: multiplicador a ser setado pelo user, na hora da precificação. Pensei numa régua de percentual para facilitar a usabilidade, mas sabendo que ela não tem tanta afinidade tecnológica e matemática, aceito sugestões suas. 
