import McpAiChatLoop, { type McpAiChatConversation } from "./McpAiChatLoop";

const WHICH_CHATTERS_MADE_US_MONEY_CONVERSATION: McpAiChatConversation = {
  firstPrompt: "Which chatters made us money this week?",
  firstAnswer: "Nina leads: $8.7k from DMs",
  firstAnswerDetail:
    "Watch Alex:\n412 messages\n$620 revenue\n3 VIP threads stalled",
  secondPrompt: "Who gets bonus?",
  secondAnswer: "Nina and Mara. Both converted whales without discounting.",
};

export default function WhichChattersMadeUsMoneyChatLoop() {
  return <McpAiChatLoop conversation={WHICH_CHATTERS_MADE_US_MONEY_CONVERSATION} />;
}
