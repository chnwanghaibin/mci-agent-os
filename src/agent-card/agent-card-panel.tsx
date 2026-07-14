import { Braces, FileText, RotateCcw, Save, Sparkles } from "lucide-react";
import { useId } from "react";
import type { Agent, AgentCardDraft } from "../types";
import { AgentCardJsonView } from "./agent-card-json-view";
import { AgentCardSummary } from "./agent-card-summary";
import { createDefaultAgentCardDraft } from "./constants";
import { useAgentCardEditor } from "./use-agent-card-editor";
import "./agent-card.css";

interface AgentCardPanelProps {
  agent: Agent;
  draft?: AgentCardDraft;
  onSave: (draft: AgentCardDraft) => void;
  onNotify: (message: string) => void;
}

export function AgentCardPanel({ agent, draft, onSave, onNotify }: AgentCardPanelProps) {
  const descriptionId = useId();
  const { state, dispatch, applyJson, reset } = useAgentCardEditor(draft, createDefaultAgentCardDraft(agent));

  const generate = (): void => {
    if (state.taskDescription.trim().length < 20) {
      onNotify("请补充更完整的 Agent 任务描述后再生成");
      return;
    }
    dispatch({ type: "generate" });
    onNotify("已根据任务描述生成 Agent Card 草稿");
  };

  const save = (): void => {
    onSave({ taskDescription: state.taskDescription, contract: state.contract, updatedAt: new Date().toISOString() });
    dispatch({ type: "saved" });
    onNotify("Agent Card 草稿已保存");
  };

  const copyJson = async (): Promise<void> => {
    await navigator.clipboard.writeText(state.jsonText);
    onNotify("JSON 契约已复制");
  };

  const apply = (): void => {
    if (applyJson()) onNotify("JSON 已应用并同步到能力摘要");
  };

  return (
    <section className="agent-card-panel">
      <header className="agent-card-header">
        <div>
          <span><Sparkles size={15} />Agent Card <b>{state.isDirty ? "未保存" : "草稿已保存"}</b></span>
          <p>用自然语言描述任务，生成可供用户阅读和其他 Agent 调用的结构化能力契约。</p>
        </div>
        <div>
          <button className="ghost-button" type="button" onClick={reset}><RotateCcw size={15} />重置</button>
          <button className="secondary-button" type="button" onClick={save} disabled={!state.isDirty}><Save size={15} />保存草稿</button>
        </div>
      </header>

      <div className="agent-card-workbench">
        <div className="agent-card-description-pane">
          <label htmlFor={descriptionId}><small>01 · Describe</small>描述这个 Agent 可以做什么</label>
          <textarea id={descriptionId} maxLength={1200} value={state.taskDescription} onChange={(event) => dispatch({ type: "describe", value: event.target.value })} />
          <div className="agent-card-description-footer">
            <span>{state.taskDescription.length} / 1200</span>
            <button className="primary-button" type="button" onClick={generate}><Sparkles size={15} />生成 Agent Card</button>
          </div>
        </div>

        <div className="agent-card-result-pane">
          <div className="agent-card-view-tabs" role="tablist">
            <button className={state.activeView === "summary" ? "active" : ""} type="button" onClick={() => dispatch({ type: "view", value: "summary" })}><FileText size={14} />能力摘要</button>
            <button className={state.activeView === "json" ? "active" : ""} type="button" onClick={() => dispatch({ type: "view", value: "json" })}><Braces size={14} />JSON 契约</button>
          </div>
          {state.activeView === "summary" ? <AgentCardSummary contract={state.contract} /> : (
            <AgentCardJsonView value={state.jsonText} error={state.error} onChange={(value) => dispatch({ type: "edit-json", value })} onApply={apply} onCopy={copyJson} />
          )}
        </div>
      </div>
    </section>
  );
}
