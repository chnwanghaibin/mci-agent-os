import { useReducer } from "react";
import type { AgentCardContract, AgentCardDraft } from "../types";
import { cloneContract, createGeneratedContract, validateAgentCard } from "./utils";

export type AgentCardView = "summary" | "json";

interface EditorState {
  taskDescription: string;
  contract: AgentCardContract;
  jsonText: string;
  activeView: AgentCardView;
  error: string;
  isDirty: boolean;
}

type EditorAction =
  | { type: "describe"; value: string }
  | { type: "generate" }
  | { type: "view"; value: AgentCardView }
  | { type: "edit-json"; value: string }
  | { type: "apply-json"; value: AgentCardContract }
  | { type: "json-error"; value: string }
  | { type: "saved" }
  | { type: "reset"; value: AgentCardDraft };

function createInitialState(draft: AgentCardDraft): EditorState {
  const contract = cloneContract(draft.contract);
  return {
    taskDescription: draft.taskDescription,
    contract,
    jsonText: JSON.stringify(contract, null, 2),
    activeView: "summary",
    error: "",
    isDirty: false,
  };
}

function reducer(state: EditorState, action: EditorAction): EditorState {
  if (action.type === "describe") return { ...state, taskDescription: action.value, isDirty: true };
  if (action.type === "view") return { ...state, activeView: action.value };
  if (action.type === "edit-json") return { ...state, jsonText: action.value, error: "", isDirty: true };
  if (action.type === "json-error") return { ...state, error: action.value };
  if (action.type === "saved") return { ...state, isDirty: false };
  if (action.type === "reset") return createInitialState(action.value);
  const contract = action.type === "generate" ? createGeneratedContract(state.taskDescription, state.contract) : action.value;
  return { ...state, contract, jsonText: JSON.stringify(contract, null, 2), error: "", isDirty: true };
}

export function useAgentCardEditor(draft: AgentCardDraft | undefined, defaultDraft: AgentCardDraft) {
  const sourceDraft = draft ?? defaultDraft;
  const [state, dispatch] = useReducer(reducer, sourceDraft, createInitialState);

  const applyJson = (): boolean => {
    try {
      const candidate: unknown = JSON.parse(state.jsonText);
      if (!validateAgentCard(candidate)) throw new Error("缺少必填契约字段或字段类型不正确");
      dispatch({ type: "apply-json", value: candidate });
      return true;
    } catch (error) {
      dispatch({ type: "json-error", value: error instanceof Error ? error.message : "JSON 格式错误" });
      return false;
    }
  };

  const reset = (): void => dispatch({ type: "reset", value: sourceDraft });

  return { state, dispatch, applyJson, reset };
}
