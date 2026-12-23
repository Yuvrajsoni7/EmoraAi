export type Analysis = {
  primary_emotion: string;
  secondary_emotions: string[];
  intensity: number;
  confidence: number;
  ambiguity: string;
  evidence: string[];
  possible_interpretations: string[];
  clarification_needed: boolean;
};
export type Decision = { strategy: string; rationale: string };
export type Perspective = {
  expressed_view: string;
  tentative_interpretations: string[];
  uncertainty: string;
  explanation_mode: string;
};
export type KnowledgeSource = { title: string; url: string; publisher: string; excerpt: string; published: string | null };
export type ChatResult = { response: string; analysis: Analysis; perspective: Perspective; decision: Decision;
  safety: { risk: string; basis: string }; sources: KnowledgeSource[];
  lookup_status: "not_requested" | "complete" | "partial" | "unavailable" };
export type Message = { id: string; role: "user" | "assistant"; content: string; result?: ChatResult; feedback?: "helpful" | "not_helpful" };
export type Conversation = { id: string; title: string; messages: Message[] };
