import { CheckCircle2, Copy, RefreshCw } from "lucide-react";

interface AgentCardJsonViewProps {
  value: string;
  error: string;
  onChange: (value: string) => void;
  onApply: () => void;
  onCopy: () => void;
}

export function AgentCardJsonView({ value, error, onChange, onApply, onCopy }: AgentCardJsonViewProps) {
  return (
    <div className="agent-card-json-view">
      <div className="agent-card-json-toolbar">
        <p>可直接编辑契约；通过校验并应用后，摘要视图会同步更新。</p>
        <div>
          <button className="ghost-button" type="button" onClick={onCopy}><Copy size={14} />复制</button>
          <button className="secondary-button" type="button" onClick={onApply}><RefreshCw size={14} />应用 JSON</button>
        </div>
      </div>
      <textarea
        aria-label="Agent Card JSON 契约"
        className={error ? "invalid" : ""}
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className={error ? "agent-card-json-status error" : "agent-card-json-status"}>
        {error ? error : <><CheckCircle2 size={14} />当前 JSON 契约有效</>}
      </div>
    </div>
  );
}
