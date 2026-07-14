import type { Agent, AgentCardContract, AgentCardDraft, AgentCardJsonSchema } from "../types";

export const AGENT_CARD_TARGET_ID = "cdr-creator";

export const DEFAULT_TASK_DESCRIPTION = `根据已审批的业务请求创建二维码及对应的 CDR 记录。

Agent 需要校验请求编号、目标链接、业务负责人和失效日期，并引用 CDR 规则知识库与 QR Code 标准。缺少关键字段或不符合规则时应拒绝创建；校验通过后生成 QR Code 资产、创建关联 CDR，并返回两个对象的可追溯标识。`;

export const DEFAULT_AGENT_CARD_CONTRACT: AgentCardContract = {
  schemaVersion: "1.0",
  agentId: AGENT_CARD_TARGET_ID,
  name: "QR Code x CDR Creation",
  status: "draft",
  version: 1,
  summary: "校验已审批的 QR Code 请求，生成合规二维码资产，并创建具备可追溯标识的关联 CDR 记录。",
  capabilities: [
    "校验 QR Code 创建请求及关键业务字段",
    "检查目标链接、负责人、失效日期和业务规则",
    "生成符合标准的 QR Code 资产",
    "创建并关联对应的 CDR 记录",
  ],
  invocation: {
    name: "create_qr_code_with_cdr",
    description: "业务请求完成审批且必填标识齐全后，由其他 Agent 或工作流调用。",
  },
  inputSchema: {
    type: "object",
    required: ["requestId", "targetUrl", "owner", "expiryDate"],
    properties: {
      requestId: { type: "string", description: "已审批的业务请求编号" },
      targetUrl: { type: "string", format: "uri", description: "二维码需要编码的目标链接" },
      owner: { type: "string", description: "二维码资产的业务负责人" },
      expiryDate: { type: "string", format: "date", description: "二维码失效日期" },
      campaignCode: { type: "string", description: "可选的活动或追踪编码" },
    },
  },
  knowledgeBases: [
    { id: "doc-cashflow-asset", name: "现金流资产标准化规则知识库", purpose: "校验 CDR 创建与资产字段要求" },
    { id: "qr-standards", name: "QR Code 标准库", purpose: "校验二维码格式、链接与有效期规范" },
  ],
  outputSchema: {
    type: "object",
    required: ["qrAssetUrl", "cdrRecordId", "validationStatus"],
    properties: {
      qrAssetUrl: { type: "string", format: "uri", description: "生成的 QR Code 资产地址" },
      cdrRecordId: { type: "string", description: "新建的 CDR 记录编号" },
      validationStatus: { type: "string", enum: ["approved", "rejected"], description: "规则校验结果" },
      warnings: { type: "array", items: { type: "string" }, description: "不阻断流程的校验提醒" },
    },
  },
};

function createSchema(fields: string[] | undefined, fallbackField: string): AgentCardJsonSchema {
  const names = fields?.length ? fields : [fallbackField];
  return {
    type: "object",
    required: names,
    properties: Object.fromEntries(names.map((name) => [name, { type: "string", description: `${name} 字段` }])),
  };
}

export function createDefaultAgentCardDraft(agent: Agent): AgentCardDraft {
  if (agent.id === AGENT_CARD_TARGET_ID) {
    return { taskDescription: DEFAULT_TASK_DESCRIPTION, contract: DEFAULT_AGENT_CARD_CONTRACT, updatedAt: "" };
  }

  const enabledSteps = agent.workflow.filter((step) => step.enabled);
  const summary = agent.purpose || `${agent.name} 的结构化能力契约。`;
  const capabilities = Array.from(new Set([summary, ...enabledSteps.map((step) => step.title)])).slice(0, 6);

  return {
    taskDescription: `Agent：${agent.name}\n\n任务目标：${summary}\n\n请根据现有输入输出、工作流和知识配置执行任务，并返回可追溯的结构化结果。`,
    updatedAt: "",
    contract: {
      schemaVersion: "1.0",
      agentId: agent.id,
      name: agent.name,
      status: "draft",
      version: 1,
      summary,
      capabilities,
      invocation: {
        name: `invoke_${agent.id.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "")}`,
        description: `需要执行“${summary}”任务时调用。`,
      },
      inputSchema: createSchema(agent.inputSchema, "input"),
      knowledgeBases: agent.knowledgeIds.map((id) => ({ id, name: id, purpose: "该 Agent 已关联的知识库" })),
      outputSchema: createSchema(agent.outputSchema, "result"),
    },
  };
}
