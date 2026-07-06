import type { BlockCategory } from './types';

export interface BlockCategoryDefinition {
  id: BlockCategory;
  label: string;
  description: string;
  order: number;
}

export const BLOCK_CATEGORIES: BlockCategoryDefinition[] = [
  {
    id: 'trigger',
    label: 'Gatilhos',
    description: 'Inicia a automação a partir de eventos, horários ou ações manuais.',
    order: 1,
  },
  {
    id: 'logic',
    label: 'Lógica',
    description: 'Controla ramificações, condições e repetições do fluxo.',
    order: 2,
  },
  {
    id: 'data',
    label: 'Dados',
    description: 'Transforma, filtra e organiza informações entre blocos.',
    order: 3,
  },
  {
    id: 'ai',
    label: 'Inteligência artificial',
    description: 'Classifica, extrai e gera conteúdo com modelos de IA.',
    order: 4,
  },
  {
    id: 'communication',
    label: 'Comunicação',
    description: 'Envia mensagens e notificações para pessoas ou canais.',
    order: 5,
  },
  {
    id: 'integration',
    label: 'Integrações',
    description: 'Conecta com APIs, bancos de dados e serviços externos.',
    order: 6,
  },
  {
    id: 'flow',
    label: 'Controle de fluxo',
    description: 'Gerencia tempo de espera, paralelismo e encerramento.',
    order: 7,
  },
  {
    id: 'utility',
    label: 'Utilitários',
    description: 'Registra eventos, trata erros e blocos auxiliares.',
    order: 8,
  },
];

export const BLOCK_CATEGORY_INDEX: Record<BlockCategory, BlockCategoryDefinition> =
  BLOCK_CATEGORIES.reduce(
    (index, category) => {
      index[category.id] = category;
      return index;
    },
    {} as Record<BlockCategory, BlockCategoryDefinition>,
  );
