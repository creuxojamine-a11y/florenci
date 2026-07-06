import type { BlockInstance } from '../../../atualizado/src/blocks/types';
import type { ExecutionContext } from '../context';
import { getValue, setValue } from '../context';
import { callAI, type AIProvider } from '../../services/ai';

export async function handleAIClassify(block: BlockInstance, context: ExecutionContext, inputs: Record<string, unknown>): Promise<void> {
  const message = String(inputs.text ?? inputs.message ?? getValue<string>(context, 'trigger.message', 'message') ?? '');
  const labels = Array.isArray(block.config.labels) ? block.config.labels.map(String) : ['default'];
  const provider = String(block.config.provider ?? 'openai') as AIProvider;
  const model = String(block.config.model ?? 'gpt-4.1');
  const apiKey = String(block.config.apiKey ?? '');
  const temperature = Number(block.config.temperature ?? 0.7);
  const useRealAI = block.config.useRealAI !== false && apiKey.trim() !== '';

  if (useRealAI) {
    const prompt = `Classifique a seguinte mensagem em uma destas categorias: ${labels.join(', ')}.\nMensagem: ${message}\nRetorne apenas a etiqueta exata sem explicações.`;
    try {
      const aiResponse = await callAI(provider, model, apiKey, prompt, temperature);
      const normalizedResponse = aiResponse.trim().toLowerCase();
      const matched = labels.find((label) => normalizedResponse.includes(String(label).toLowerCase()));
      setValue(context, block.id, 'label', matched ?? String(labels[0]));
      return;
    } catch (error) {
      console.error('AI classify failed, falling back to local labels:', error);
    }
  }

  const normalized = message.toLowerCase();
  const matched = labels.find((label: string) => normalized.includes(String(label).toLowerCase()));
  setValue(context, block.id, 'label', matched ?? String(labels[0]));
}
