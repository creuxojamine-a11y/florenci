import express from 'express';
import type { AutomationFlow } from '../atualizado/src/blocks/types';
import { executeFlow } from './engine/executor';
import { EXAMPLE_FLOWS } from '../atualizado/src/blocks/examples';

const app = express();
const PORT = process.env.PORT || 8000;

app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

/**
 * Health check endpoint
 * GET /health -> { status: "ok" }
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({ message: 'CommerceFlow Backend - v1.0.0', version: '1.0.0' });
});

/**
 * Returns available example flows for quick testing.
 */
app.get('/flow/examples', (req, res) => {
  res.json(
    EXAMPLE_FLOWS.map(({ id, name, description, version }) => ({
      id,
      name,
      description,
      version,
    }))
  );
});

/**
 * Execute a flow by payload or run one of the built-in example flows.
 */
app.post('/flow/execute', async (req, res) => {
  try {
    const body = req.body as {
      flow?: AutomationFlow;
      exampleFlowId?: string;
      variables?: Record<string, unknown>;
      aiConfig?: {
        provider?: string;
        model?: string;
        apiKey?: string;
        temperature?: number;
        useRealAI?: boolean;
      };
    };

    let flow: AutomationFlow | undefined = body.flow;

    if (body.exampleFlowId) {
      flow = EXAMPLE_FLOWS.find((candidate) => candidate.id === body.exampleFlowId);
      if (!flow) {
        return res.status(404).json({ error: `Example flow not found: ${body.exampleFlowId}` });
      }
    }

    if (!flow) {
      return res.status(400).json({ error: 'Missing flow payload or exampleFlowId' });
    }

    if (body.aiConfig) {
      const aiConfig = body.aiConfig;
      flow = {
        ...flow,
        blocks: flow.blocks.map((block) => {
          if (block.kind === 'ai.agent' || block.kind === 'ai.classify') {
            return {
              ...block,
              config: {
                ...block.config,
                provider: aiConfig.provider ?? block.config.provider,
                model: aiConfig.model ?? block.config.model,
                apiKey: aiConfig.apiKey ?? block.config.apiKey,
                temperature: aiConfig.temperature ?? block.config.temperature,
                useRealAI: aiConfig.useRealAI ?? block.config.useRealAI,
              },
            };
          }
          return block;
        }),
      };
    }

    const result = await executeFlow(flow, body.variables ?? {});
    res.json({ result: { executedBlocks: result.executedBlocks, values: result.context.values, variables: result.context.variables } });
  } catch (error) {
    console.error('Flow execution error:', error);
    res.status(500).json({ error: 'Failed to execute flow', details: String(error) });
  }
});

/**
 * 404 handler
 */
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

/**
 * Start server
 */
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
