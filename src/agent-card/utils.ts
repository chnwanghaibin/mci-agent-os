import type { AgentCardContract, AgentCardSchemaProperty } from "../types";

export function cloneContract(contract: AgentCardContract): AgentCardContract {
  return JSON.parse(JSON.stringify(contract)) as AgentCardContract;
}

export function createGeneratedContract(taskDescription: string, currentContract: AgentCardContract): AgentCardContract {
  const contract = cloneContract(currentContract);
  const normalized = taskDescription.replace(/\s+/g, " ").trim();
  const sentence = normalized.match(/^.*?[。！？.!?](?:\s|$)/)?.[0]?.trim() ?? normalized;
  contract.summary = sentence.length > 110 ? `${sentence.slice(0, 107)}…` : sentence;
  return contract;
}

export function validateAgentCard(value: unknown): value is AgentCardContract {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const contract = value as Partial<AgentCardContract>;
  return Boolean(
    contract.schemaVersion === "1.0"
      && contract.agentId
      && contract.name
      && contract.summary
      && Array.isArray(contract.capabilities)
      && contract.capabilities.length
      && contract.invocation?.name
      && contract.inputSchema?.properties
      && Array.isArray(contract.knowledgeBases)
      && contract.outputSchema?.properties,
  );
}

export function formatSchemaType(property: AgentCardSchemaProperty): string {
  if (property.enum?.length) return property.enum.join(" | ");
  if (property.format) return `${property.type} · ${property.format}`;
  if (property.type === "array") return `array<${property.items?.type ?? "value"}>`;
  return property.type;
}
