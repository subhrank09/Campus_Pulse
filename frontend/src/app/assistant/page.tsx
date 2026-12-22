
"use client";

import { useState } from "react";
import { Bot, Send, Sparkles, User, Utensils } from "lucide-react";

import AppShell from "@/components/layouts/AppShell";
import { restaurants } from "@/data/restaurants";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AssistantPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hey! I'm your CampusPulse Food Buddy. Tell me your budget, cravings or food preferences, and I'll help you discover a meal!",
    },
  ]);

  function sendMessage(text?: string) {
    const question = (text ?? input).trim();
    if (!question) return;

    const lower = question.toLowerCase();

    const matches = restaurants.filter((restaurant) => {
      if (lower.includes("biryani"))
        return restaurant.cuisine.toLowerCase().includes("biryani");

      if (lower.includes("pizza"))
        return restaurant.cuisine.toLowerCase().includes("pizza");

      if (lower.includes("burger"))
        return restaurant.cuisine.toLowerCase().includes("burger");

      if (lower.includes("roll"))
        return restaurant.cuisine.toLowerCase().includes("roll");

      const budgetMatch = lower.match(/(?:under|below|within)\s*₹?\s*(\d+)/);
      if (budgetMatch) {
        return restaurant.priceForTwo <= Number(budgetMatch[1]);
      }

      return true;
    });

    let response = "";

    if (matches.length > 0) {
      response =
        `Here are some options based on your request:\n\n` +
        matches
          .slice(0, 3)
          .map(
            (restaurant) =>
              `🍽️ ${restaurant.name}\n${restaurant.cuisine} · ₹${restaurant.priceForTwo} for two · ${restaurant.rating}★`
          )
          .join("\n\n") +
        "\n\nThese are sample recommendations from our campus prototype dataset.";
    } else {
      response =
        "I couldn't find a matching restaurant in our sample dataset. Try asking for biryani, pizza, burgers, rolls or a budget-based recommendation.";
    }

    setMessages((previous) => [
      ...previous,
      { role: "user", content: question },
      { role: "assistant", content: response },
    ]);

    setInput("");
  }

  const suggestions = [
    "Find food under ₹150",
    "I want biryani",
    "Suggest something for a group",
    "Show me pizza options",
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-purple-600">
            AI-powered discovery
          </span>
          <h1 className="mt-2 text-3xl font-black">AI Food Assistant</h1>
          <p className="mt-2 text-sm text-gray-500">
            Your personal food companion for smarter campus decisions.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-sm">
          <div className="flex items-center gap-3 bg-gradient-to-r from-purple-600 to-orange-500 p-5 text-white">
            <div className="rounded-xl bg-white/20 p-3">
              <Bot size={27} />
            </div>
            <div>
              <h2 className="font-bold">CampusPulse Food Buddy</h2>
              <p className="text-xs text-white/80">
                Interactive recommendation prototype
              </p>
            </div>
            <span className="ml-auto rounded-full bg-white/20 px-3 py-1 text-[10px] font-bold">
              DEMO
            </span>
          </div>

          <div className="flex min-h-[400px] flex-col gap-5 bg-[#fffdfb] p-5 md:p-7">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  message.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`rounded-xl p-2 ${
                    message.role === "user"
                      ? "bg-orange-100 text-orange-600"
                      : "bg-purple-100 text-purple-600"
                  }`}
                >
                  {message.role === "user" ? (
                    <User size={19} />
                  ) : (
                    <Bot size={19} />
                  )}
                </div>

                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl p-4 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "bg-orange-500 text-white"
                      : "border border-gray-100 bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 bg-white p-5">
            <div className="mb-4 flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border border-purple-100 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-2"
            >
              <Sparkles size={20} className="ml-2 text-purple-500" />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="What are you craving today?"
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-purple-600 p-3 text-white hover:bg-purple-700"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-purple-50 p-4">
          <Utensils className="shrink-0 text-purple-600" />
          <p className="text-xs leading-relaxed text-gray-600">
            Prototype note: Recommendations currently use local sample
            data and simple matching rules. Actual AI-powered
            personalization will be integrated in the backend phase.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
