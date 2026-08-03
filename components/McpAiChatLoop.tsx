"use client";

/* eslint-disable @next/next/no-img-element -- Exact tiny Figma exports use fixed CSS dimensions. */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import styles from "./McpAiChatLoop.module.css";

type MessageId = "user-1" | "assistant-1" | "user-2" | "assistant-2";

type Message = {
  id: MessageId;
  role: "user" | "assistant";
  blocks: readonly string[];
};

type SendState = "idle" | "active" | "pressing";
type ThinkingState = "hidden" | "entering" | "active" | "exiting";

export type McpAiChatConversation = {
  firstPrompt: string;
  firstAnswer: string;
  firstAnswerDetail: string;
  secondPrompt: string;
  secondAnswer: string;
};

export const WHAT_DID_WE_MISS_CONVERSATION: McpAiChatConversation = {
  firstPrompt: "What did we miss yesterday?",
  firstAnswer: "$3,420 recoverable",
  firstAnswerDetail:
    "9 VIP DMs unanswered\n2 PPVs drafted, never sent\n14 expired subs need winback",
  secondPrompt: "Which chatters made us money this week?",
  secondAnswer:
    "Reassign Mia’s VIP queue. Start with Liam R. and Sophie K. Both tipped this week.",
};

function createMessages(conversation: McpAiChatConversation) {
  return {
    user1: {
      id: "user-1",
      role: "user",
      blocks: [conversation.firstPrompt],
    },
    assistant1Summary: {
      id: "assistant-1",
      role: "assistant",
      blocks: [conversation.firstAnswer],
    },
    assistant1: {
      id: "assistant-1",
      role: "assistant",
      blocks: [conversation.firstAnswer, conversation.firstAnswerDetail],
    },
    user2: {
      id: "user-2",
      role: "user",
      blocks: [conversation.secondPrompt],
    },
    assistant2: {
      id: "assistant-2",
      role: "assistant",
      blocks: [conversation.secondAnswer],
    },
  } as const satisfies Record<string, Message>;
}

export const MCP_AI_CHAT_TIMING = {
  initialPause: 450,
  character: 24,
  punctuationPause: 24,
  typedHold: 260,
  sendPress: 140,
  messageEntrance: 250,
  thinkingEntrance: 160,
  thinkingActiveFirst: 760,
  thinkingActiveSecond: 820,
  thinkingExit: 150,
  assistantFollowupDelay: 360,
  betweenResponses: 420,
  completedHold: 1700,
  resetPause: 450,
} as const;

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const handleAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", handleAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", handleAbort, { once: true });
  });
}

function AssistantIcon() {
  return (
    <span className={styles.assistantIcon} aria-hidden="true">
      <img src="/mcp-ai-chat/assistant.svg" alt="" />
    </span>
  );
}

function MessageGroup({
  message,
  register,
}: {
  message: Message;
  register: (id: MessageId, node: HTMLDivElement | null) => void;
}) {
  if (message.role === "user") {
    return (
      <div
        ref={(node) => register(message.id, node)}
        className={`${styles.messageGroup} ${styles.userGroup}`}
        data-message-id={message.id}
      >
        <div className={styles.userBubble}>{message.blocks[0]}</div>
      </div>
    );
  }

  return (
    <div
      ref={(node) => register(message.id, node)}
      className={`${styles.messageGroup} ${styles.assistantGroup}`}
      data-message-id={message.id}
    >
      <AssistantIcon />
      <div className={styles.assistantBubbles}>
        {message.blocks.map((block, index) => (
          <div
            className={`${styles.assistantBubble} ${
              message.id === "assistant-1" && index === 1 ? styles.detailBubble : ""
            } ${
              message.id === "assistant-1" && index === 1 ? styles.bubbleEntrance : ""
            } ${message.id === "assistant-2" ? styles.longBubble : ""}`}
            key={`${message.id}-${index}`}
          >
            {block}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function McpAiChatLoop({
  conversation = WHAT_DID_WE_MISS_CONVERSATION,
}: {
  conversation?: McpAiChatConversation;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const messageNodes = useRef(new Map<MessageId, HTMLDivElement>());
  const previousRects = useRef(new Map<MessageId, DOMRect>());
  const [messages, setMessages] = useState<Message[]>([]);
  const [composerText, setComposerText] = useState("");
  const [sendState, setSendState] = useState<SendState>("idle");
  const [thinkingState, setThinkingState] = useState<ThinkingState>("hidden");
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const conversationMessages = useMemo(() => createMessages(conversation), [conversation]);
  const finalMessages = useMemo<readonly Message[]>(
    () => [
      conversationMessages.user1,
      conversationMessages.assistant1,
      conversationMessages.user2,
      conversationMessages.assistant2,
    ],
    [conversationMessages],
  );

  const displayedMessages = useMemo(
    () => (reducedMotion ? [...finalMessages] : messages),
    [finalMessages, messages, reducedMotion],
  );

  const registerMessage = (id: MessageId, node: HTMLDivElement | null) => {
    if (node) messageNodes.current.set(id, node);
    else messageNodes.current.delete(id);
  };

  useLayoutEffect(() => {
    const nextRects = new Map<MessageId, DOMRect>();

    displayedMessages.forEach(({ id }) => {
      const node = messageNodes.current.get(id);
      if (!node) return;

      const current = node.getBoundingClientRect();
      const previous = previousRects.current.get(id);
      nextRects.set(id, current);

      if (!reducedMotion && previous) {
        const deltaY = previous.top - current.top;
        if (Math.abs(deltaY) > 0.5) {
          node.animate(
            [
              { transform: `translate3d(0, ${deltaY}px, 0)` },
              { transform: "translate3d(0, 0, 0)" },
            ],
            {
              duration: MCP_AI_CHAT_TIMING.messageEntrance,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            },
          );
        }
      }
    });

    previousRects.current = nextRects;
  }, [displayedMessages, reducedMotion]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.08 },
    );
    if (rootRef.current) observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibility = () => setPageVisible(document.visibilityState === "visible");
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!inView || !pageVisible || reducedMotion) return;

    const controller = new AbortController();
    const { signal } = controller;

    const reset = () => {
      previousRects.current.clear();
      setMessages([]);
      setComposerText("");
      setSendState("idle");
      setThinkingState("hidden");
    };

    const typePrompt = async (prompt: string) => {
      for (let index = 1; index <= prompt.length; index += 1) {
        setComposerText(prompt.slice(0, index));
        if (index === 1) setSendState("active");
        const typedCharacter = prompt[index - 1];
        await wait(
          MCP_AI_CHAT_TIMING.character +
            (/[?.!,]/.test(typedCharacter) ? MCP_AI_CHAT_TIMING.punctuationPause : 0),
          signal,
        );
      }
    };

    const send = async (message: Message) => {
      await wait(MCP_AI_CHAT_TIMING.typedHold, signal);
      setSendState("pressing");
      await wait(MCP_AI_CHAT_TIMING.sendPress, signal);
      setMessages((current) => [...current, message]);
      setComposerText("");
      setSendState("idle");
      await wait(MCP_AI_CHAT_TIMING.messageEntrance, signal);
    };

    const think = async (activeDuration: number) => {
      setThinkingState("entering");
      await wait(MCP_AI_CHAT_TIMING.thinkingEntrance, signal);
      setThinkingState("active");
      await wait(activeDuration, signal);
      setThinkingState("exiting");
      await wait(MCP_AI_CHAT_TIMING.thinkingExit, signal);
      setThinkingState("hidden");
    };

    const addAssistant = async (message: Message) => {
      setMessages((current) => [...current, message]);
      await wait(MCP_AI_CHAT_TIMING.messageEntrance, signal);
    };

    const expandAssistant = async (message: Message) => {
      await wait(MCP_AI_CHAT_TIMING.assistantFollowupDelay, signal);
      setMessages((current) =>
        current.map((item) => (item.id === message.id ? message : item)),
      );
      await wait(MCP_AI_CHAT_TIMING.messageEntrance, signal);
    };

    const run = async () => {
      reset();
      await wait(MCP_AI_CHAT_TIMING.initialPause, signal);

      while (!signal.aborted) {
        await typePrompt(conversation.firstPrompt);
        await send(conversationMessages.user1);
        await think(MCP_AI_CHAT_TIMING.thinkingActiveFirst);
        await addAssistant(conversationMessages.assistant1Summary);
        await expandAssistant(conversationMessages.assistant1);
        await wait(MCP_AI_CHAT_TIMING.betweenResponses, signal);

        await typePrompt(conversation.secondPrompt);
        await send(conversationMessages.user2);
        await think(MCP_AI_CHAT_TIMING.thinkingActiveSecond);
        await addAssistant(conversationMessages.assistant2);
        await wait(MCP_AI_CHAT_TIMING.completedHold, signal);

        reset();
        await wait(MCP_AI_CHAT_TIMING.resetPause, signal);
      }
    };

    void run().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        console.error("McpAiChatLoop timeline failed", error);
      }
    });

    return () => controller.abort();
  }, [conversation, conversationMessages, inView, pageVisible, reducedMotion]);

  const isTyping = composerText.length > 0;
  const thinkingVisible = thinkingState !== "hidden";

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${reducedMotion ? styles.reducedMotion : ""}`}
      aria-hidden="true"
    >
      <div className={styles.frame} data-layer-name="Hero">
        <div className={styles.surface}>
          <div className={styles.topBar} data-layer-name="Top Bar">
            <div className={styles.logo}>
              <img src="/mcp-ai-chat/mcp-logo.svg" alt="" />
              <span>MCP</span>
            </div>

            <div className={styles.urlBar} data-layer-name="URL Bar">
              <img className={styles.lockIcon} src="/mcp-ai-chat/lock.svg" alt="" />
              <span className={styles.urlText}>
                <span>app.onlyfansapi.com</span>
                <span>/mcp-servers-gpt</span>
              </span>
              <img className={styles.reloadIcon} src="/mcp-ai-chat/reload.svg" alt="" />
            </div>

            <img
              className={styles.browserControls}
              src="/mcp-ai-chat/browser-controls.svg"
              alt=""
              data-layer-name="Browser Controls"
            />
          </div>

          <div className={styles.chat} data-layer-name="Chat">
            <div className={styles.messageViewport}>
              <div className={styles.messageStack}>
                {displayedMessages.map((message) => (
                  <MessageGroup
                    key={message.id}
                    message={message}
                    register={registerMessage}
                  />
                ))}
              </div>
            </div>

            <div
              className={`${styles.thinkingSlot} ${
                thinkingState === "hidden" ? "" : styles[thinkingState]
              }`}
              data-visible={thinkingVisible}
            >
              <span className={styles.thinkingText}>Thinking...</span>
            </div>
          </div>

          <div className={styles.writeBar} data-layer-name="Write Bar">
            <div className={styles.leadingButton} data-layer-name="Leading Button">
              <img src="/mcp-ai-chat/leading.svg" alt="" />
            </div>

            <div
              className={`${styles.write} ${isTyping ? styles.writeTyping : ""}`}
              data-layer-name="Write"
              data-state={isTyping ? "typing" : "idle"}
            >
              <span>{isTyping ? composerText : "Ask Anything..."}</span>
              {isTyping ? <i className={styles.caret} /> : null}
            </div>

            <div
              className={`${styles.send} ${sendState === "idle" ? "" : styles[sendState]}`}
              data-layer-name="Send"
              data-state={sendState}
            >
              <img src="/mcp-ai-chat/send.svg" alt="" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
