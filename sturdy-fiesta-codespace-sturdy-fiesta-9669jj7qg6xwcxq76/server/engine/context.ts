export interface ExecutionContext {
  variables: Record<string, unknown>;
  values: Record<string, unknown>;
}

const serializeKey = (key: string, port?: string) => (port ? `${key}:${port}` : key);

export function createExecutionContext(initialVariables: Record<string, unknown> = {}): ExecutionContext {
  return {
    variables: { ...initialVariables },
    values: {},
  };
}

export function setValue(context: ExecutionContext, key: string, value: unknown): void;
export function setValue(context: ExecutionContext, key: string, port: string, value: unknown): void;
export function setValue(context: ExecutionContext, key: string, portOrValue: string | unknown, value?: unknown): void {
  if (value === undefined) {
    context.values[serializeKey(key)] = portOrValue;
  } else {
    context.values[serializeKey(key, portOrValue as string)] = value;
  }
}

export function getValue<T = unknown>(context: ExecutionContext, key: string): T | undefined;
export function getValue<T = unknown>(context: ExecutionContext, key: string, port: string): T | undefined;
export function getValue<T = unknown>(context: ExecutionContext, key: string, port?: string): T | undefined {
  return context.values[serializeKey(key, port)] as T;
}

export function setVariable(context: ExecutionContext, key: string, value: unknown): void {
  context.variables[key] = value;
}

export function getVariable<T = unknown>(context: ExecutionContext, key: string): T | undefined {
  return context.variables[key] as T;
}
