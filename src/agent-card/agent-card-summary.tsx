import { BookOpen, Braces, CheckCircle2, Send } from "lucide-react";
import type { AgentCardContract, AgentCardJsonSchema } from "../types";
import { formatSchemaType } from "./utils";

interface AgentCardSummaryProps {
  contract: AgentCardContract;
}

interface SchemaListProps {
  schema: AgentCardJsonSchema;
}

function SchemaList({ schema }: SchemaListProps) {
  const requiredFields = new Set(schema.required);
  return (
    <div className="agent-card-parameter-list">
      {Object.entries(schema.properties).map(([name, property]) => (
        <div key={name} title={property.description}>
          <span>{name}{requiredFields.has(name) ? <b> *</b> : null}</span>
          <code>{formatSchemaType(property)}</code>
        </div>
      ))}
    </div>
  );
}

export function AgentCardSummary({ contract }: AgentCardSummaryProps) {
  const monogram = contract.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="agent-card-summary">
      <div className="agent-card-summary-hero">
        <span className="agent-card-monogram">{monogram}</span>
        <div>
          <small>Capability</small>
          <h3>{contract.name}</h3>
          <p>{contract.summary}</p>
        </div>
      </div>

      <section className="agent-card-summary-section">
        <h4><CheckCircle2 size={14} />可以完成</h4>
        <ul>{contract.capabilities.map((capability) => <li key={capability}>{capability}</li>)}</ul>
      </section>

      <div className="agent-card-summary-grid">
        <section>
          <h4><Send size={14} />如何调用</h4>
          <code>{contract.invocation.name}</code>
          <p>{contract.invocation.description}</p>
        </section>
        <section>
          <h4><BookOpen size={14} />知识库</h4>
          {contract.knowledgeBases.map((knowledge) => (
            <p className="agent-card-knowledge" key={knowledge.id} title={knowledge.purpose}>{knowledge.name}</p>
          ))}
        </section>
      </div>

      <div className="agent-card-summary-grid schema">
        <section>
          <h4><Braces size={14} />输入参数</h4>
          <SchemaList schema={contract.inputSchema} />
        </section>
        <section>
          <h4><Braces size={14} />输出参数</h4>
          <SchemaList schema={contract.outputSchema} />
        </section>
      </div>
    </div>
  );
}
