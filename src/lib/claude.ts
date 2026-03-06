import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function analyzePost(content: string): Promise<string> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Analyze the following social media post and provide a structured analysis covering:

1. **Main Topic**: What is this post primarily about?
2. **Key Themes**: What are the 2-3 central themes or ideas?
3. **Core Arguments/Insights**: What is the author arguing or sharing?
4. **Target Audience**: Who is this post written for?
5. **Tone & Style**: What is the emotional tone and communication style?
6. **Podcast Potential**: Why would this make an interesting podcast topic?

Post:
${content}`,
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }
  return textBlock.text;
}

export async function generatePodcastScript(
  post: string,
  analysis: string,
  authorName: string,
  platform: string
): Promise<string> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: `You are a professional podcast scriptwriter. Write an engaging 3-5 minute podcast script based on the social media post below.

The script should:
- Open with a compelling hook that draws in the listener
- Introduce the original post and its author naturally
- Expand on the key ideas with additional context, examples, and your own insights
- Explore the implications and why this matters to the audience
- End with a thought-provoking closing and clear call-to-action
- Be written in a conversational, engaging tone for audio delivery
- Include [PAUSE], [EMPHASIS], and [SLOW DOWN] cues where appropriate

Original Post (from ${platform}, by ${authorName}):
${post}

Analysis:
${analysis}

Write the complete podcast script now:`,
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }
  return textBlock.text;
}
