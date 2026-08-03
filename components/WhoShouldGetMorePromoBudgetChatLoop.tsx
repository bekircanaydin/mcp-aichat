import McpAiChatLoop, { type McpAiChatConversation } from "./McpAiChatLoop";

const WHO_SHOULD_GET_MORE_PROMO_BUDGET_CONVERSATION: McpAiChatConversation = {
  firstPrompt: "Who should get more promo budget this week?",
  firstAnswer: "Put traffic behind Mia",
  firstAnswerDetail:
    "Best fan LTV\n31% PPV conversion\nLowest refund risk\nFastest first-tip window",
  secondPrompt: "Who loses budget?",
  secondAnswer:
    "Ava for now. Lots of new subs, weak renewal quality. Shift 30% to Mia.",
};

export default function WhoShouldGetMorePromoBudgetChatLoop() {
  return <McpAiChatLoop conversation={WHO_SHOULD_GET_MORE_PROMO_BUDGET_CONVERSATION} />;
}
