import McpAiChatLoop, { type McpAiChatConversation } from "./McpAiChatLoop";

const GIVE_ME_TODAYS_OWNER_BRIEF_CONVERSATION: McpAiChatConversation = {
  firstPrompt: "Give me today’s owner brief.",
  firstAnswer: "3 things need attention",
  firstAnswerDetail:
    "Mia down 24%\n2 whales quiet 48h\nTuesday PPV missed best window",
  secondPrompt: "Highest leverage fix?",
  secondAnswer:
    "Reassign VIP queue before noon. Estimated recovery: $1.8k-$2.4k.",
};

export default function GiveMeTodaysOwnerBriefChatLoop() {
  return <McpAiChatLoop conversation={GIVE_ME_TODAYS_OWNER_BRIEF_CONVERSATION} />;
}
