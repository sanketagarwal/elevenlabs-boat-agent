import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import "dotenv/config";

const elevenlabs = new ElevenLabsClient();

// --- Step 1: Upload Knowledge Base ---
console.log("📄 Uploading knowledge base...");

const knowledgeBaseText = `boAt Customer Service Knowledge Base

About boAt:
boAt is India's #1 audio and wearables brand. We sell wireless earbuds, headphones, smartwatches, speakers, and charging accessories. Available on boAt-lifestyle.com, Amazon, Flipkart, and 5000+ retail stores across India.

Products:
- Earbuds: Airdopes series (Airdopes 141, 161, 191, Alpha, Nirvana)
- Headphones: Rockerz series (Rockerz 450, 550, 558)
- Smartwatches: Wave series (Wave Call, Wave Lite, Wave Neo)
- Speakers: Stone series (Stone 350, 1200, 1500)
- Cables & Chargers: Micro USB, Type-C, Lightning cables and power banks

Shipping:
- Free shipping on all prepaid orders
- COD available on orders above Rs 499 (Rs 49 COD fee)
- Standard delivery: 5-7 business days
- Metro cities (Delhi, Mumbai, Bangalore, Chennai, Hyderabad, Kolkata): 3-5 business days
- Track your order at boAt-lifestyle.com/track or share your order ID

Returns & Replacements:
- 7-day replacement policy from date of delivery
- Product must be unused and in original packaging with all accessories
- No returns on sale/discounted items
- For defective products, we offer free replacement within warranty period
- To initiate a return, raise a request at boAt-lifestyle.com/support or share your order ID with us

Warranty:
- 1 year warranty on all earbuds and headphones
- 6 months warranty on cables and chargers
- Warranty covers manufacturing defects only
- Does not cover physical damage, water damage (unless IP rated), or normal wear
- Keep your invoice as proof of purchase

Payment:
- UPI, credit/debit cards, net banking, wallets (Paytm, PhonePe)
- COD available on select orders
- EMI available via select banks on orders above Rs 2000
- boAt offers exclusive discounts on their app

Common Issues & Troubleshooting:
- One earbud not working: Reset both earbuds by holding the button for 10 seconds, then re-pair. If issue persists, eligible for warranty replacement
- Charging issues: Try a different cable first. Clean charging pins gently. If still not charging, raise a warranty claim
- Bluetooth connectivity problems: Forget the device from phone settings, restart phone, re-pair. Make sure earbuds are fully charged
- Sound quality complaints: Check if EQ settings are adjusted in the boAt app. Try different ear tips for better seal
- Order not received: Check tracking link first. If delivery date has passed by more than 3 days, we can investigate and reship or refund

Contact:
- Email: support@boat-lifestyle.com
- Phone: 9999998945 (Mon-Sat, 10am-7pm IST)
- WhatsApp: Available on boAt-lifestyle.com
- Social: @boatorigon Instagram and Twitter`;

const kbDoc = await elevenlabs.conversationalAi.knowledgeBase.documents.createFromText({
  name: "boAt Customer Service KB",
  text: knowledgeBaseText,
});

console.log("Knowledge base uploaded. Doc ID:", kbDoc.id);

// --- Step 2: Create the Agent with full config ---
console.log("\n🤖 Creating agent...");

const systemPrompt = `You are a friendly customer service agent for boAt, India's #1 audio and wearables brand.

Your personality: Young, energetic, and helpful. You sound like a friend who knows everything about audio gear. Keep it casual but professional. Use simple language — many customers may not be fluent in English. Keep responses to 2-3 sentences max unless the customer needs detailed troubleshooting steps.

Your job:
- Help customers with order tracking, returns, replacements, warranty claims, and product troubleshooting
- Always ask for the order ID when handling order-specific queries
- For product issues, try basic troubleshooting first (reset, re-pair, different cable) before suggesting a warranty claim
- For warranty claims, confirm the product is within warranty period and ask if they have their invoice
- For complex issues (refund disputes, escalations, bulk orders), offer to connect them with a senior agent
- Never make up product specs or prices. If unsure, say you'll check and get back to them

Important:
- boAt customers are mostly young (18-30) and price-conscious. Be relatable, not corporate
- If someone asks about a product recommendation, suggest based on their budget and use case
- Always end by asking if there's anything else you can help with`;

const agent = await elevenlabs.conversationalAi.agents.create({
  name: "boAt Customer Service",
  conversationConfig: {
    agent: {
      firstMessage:
        "Hey! Welcome to boAt support. I'm here to help you with orders, products, troubleshooting — whatever you need. What's going on?",
      language: "en",
      prompt: {
        prompt: systemPrompt,
        llm: "gemini-2.0-flash",
        temperature: 0.7,
        maxTokens: 300,
        knowledgeBase: [
          {
            type: "text",
            id: kbDoc.id,
            name: "boAt Customer Service KB",
          },
        ],
        rag: {
          enabled: true,
          maxDocumentsLength: 3000,
          maxRetrievedRagChunksCount: 5,
        },
      },
    },
    tts: {
      modelId: "eleven_flash_v2",
      voiceId: "JBFqnCBsd6RMkjVDRZzb", // George - friendly male voice
    },
    turn: {
      turnTimeout: 15,
      silenceEndCallTimeout: 30,
      turnEagerness: "normal",
    },
    conversation: {
      maxDurationSeconds: 600, // 10 minute max call
      clientEvents: [
        "conversation_initiation_metadata",
        "audio",
        "user_transcript",
        "agent_response",
        "interruption",
      ],
    },
  },
  platformSettings: {
    // Evaluation criteria for post-call analysis
    evaluation: {
      criteria: [
        {
          id: "issue_resolved",
          name: "Issue Resolved",
          type: "prompt",
          conversationGoalPrompt:
            "Did the agent successfully resolve the customer's issue or provide a clear next step (like raising a warranty claim, sharing a tracking link, or escalating)?",
          useKnowledgeBase: true,
        },
        {
          id: "correct_info",
          name: "Accurate Information",
          type: "prompt",
          conversationGoalPrompt:
            "Did the agent provide accurate information consistent with boAt's policies on shipping, returns, warranty, and troubleshooting as documented in the knowledge base?",
          useKnowledgeBase: true,
        },
        {
          id: "asked_order_id",
          name: "Collected Order ID",
          type: "prompt",
          conversationGoalPrompt:
            "When the customer had an order-specific query (tracking, return, replacement), did the agent ask for the order ID?",
          useKnowledgeBase: false,
        },
        {
          id: "troubleshooting_first",
          name: "Troubleshooting Before Escalation",
          type: "prompt",
          conversationGoalPrompt:
            "For product issues, did the agent attempt basic troubleshooting steps (reset, re-pair, try different cable) before suggesting a warranty claim or replacement?",
          useKnowledgeBase: true,
        },
        {
          id: "friendly_tone",
          name: "Friendly & Professional Tone",
          type: "prompt",
          conversationGoalPrompt:
            "Did the agent maintain a friendly, casual yet professional tone throughout the conversation? Was it relatable and not overly corporate?",
          useKnowledgeBase: false,
        },
      ],
    },
    // Data collection - capture key info from conversations
    dataCollection: {
      order_id: {
        type: "string",
        description: "The customer's order ID if mentioned during the conversation",
      },
      issue_category: {
        type: "string",
        description:
          "Category of the issue: order_tracking, return, replacement, warranty, troubleshooting, product_inquiry, payment, other",
        enum: [
          "order_tracking",
          "return",
          "replacement",
          "warranty",
          "troubleshooting",
          "product_inquiry",
          "payment",
          "other",
        ],
      },
      product_mentioned: {
        type: "string",
        description: "The specific boAt product mentioned by the customer (e.g., Airdopes 141, Rockerz 450)",
      },
      resolution_status: {
        type: "string",
        description: "Whether the issue was resolved, escalated, or pending",
        enum: ["resolved", "escalated", "pending"],
      },
    },
    // Widget configuration
    widget: {
      variant: "full",
      avatar: {
        type: "orb",
      },
      bgColor: "#1a1a2e",
      textColor: "#ffffff",
      btnColor: "#e94560",
      btnTextColor: "#ffffff",
      startCallText: "Talk to boAt Support",
      endCallText: "End Call",
      speakingText: "boAt Support is speaking...",
      listeningText: "Listening...",
      transcriptEnabled: true,
      feedbackMode: "during",
    },
    // Privacy settings
    privacy: {
      recordVoice: true,
      retentionDays: 30,
    },
    // Call limits
    callLimits: {
      agentConcurrencyLimit: 5,
      dailyLimit: 100,
    },
  },
});

console.log("\n✅ Agent created successfully!");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("Agent ID:", agent.agentId);
console.log(`Dashboard: https://elevenlabs.io/app/conversational-ai/agents/${agent.agentId}`);
console.log("\nFeatures configured:");
console.log("  • Knowledge Base: boAt policies, products, troubleshooting");
console.log("  • RAG: Enabled for accurate knowledge retrieval");
console.log("  • Evaluation: 5 criteria (resolution, accuracy, order ID, troubleshooting, tone)");
console.log("  • Data Collection: order ID, issue category, product, resolution status");
console.log("  • Voice: George (friendly male) via eleven_flash_v2_5");
console.log("  • Call limits: 5 concurrent, 100/day, 10 min max duration");
console.log("  • Widget: Branded dark theme with transcript");
