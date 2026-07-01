import { Router, Request, Response } from "express";
import OpenAI, { toFile } from "openai";
import { logger } from "../lib/logger";
import { SCENARIOS } from "./scenarios";
import { randomUUID } from "crypto";

const router = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// In-memory gallery (session-scoped, capped at 20)
const gallery: Array<{
  id: string;
  scenarioId: string;
  scenarioName: string;
  imageUrl: string;
  createdAt: string;
  prompt: string;
}> = [];

// ---------------------------------------------------------------------------
// POST /photos/analyze
// Uses gpt-4o-mini (16× cheaper than gpt-4o) + detail:"low" (85 image tokens
// vs up to ~1700 for "high") — perfectly sufficient for a face description.
// Returns structured JSON via response_format to avoid prose+JSON parsing.
// ---------------------------------------------------------------------------
router.post("/photos/analyze", async (req: Request, res: Response) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      res.status(400).json({ error: "imageBase64 is required" });
      return;
    }

    const base64Data = imageBase64.includes(",")
      ? imageBase64.split(",")[1]
      : imageBase64;

    let mimeType = "image/jpeg";
    if (imageBase64.startsWith("data:image/png")) mimeType = "image/png";
    else if (imageBase64.startsWith("data:image/webp")) mimeType = "image/webp";

    const dataUrl = `data:${mimeType};base64,${base64Data}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",          // 16× cheaper than gpt-4o, same accuracy here
      max_tokens: 220,               // Structured JSON needs far fewer tokens
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            'You are a concise image analyst. Respond ONLY with valid JSON in this exact shape: {"detected":bool,"description":"...","age":"...","gender":"...","hair":"...","features":"..."}. description should be a single vivid sentence (max 60 words) usable as a text-to-image subject.',
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              // detail:"low" = 85 fixed image tokens regardless of resolution
              // detail:"high" = up to ~1700 tokens — wasteful for face description
              image_url: { url: dataUrl, detail: "low" },
            },
            {
              type: "text",
              text: "Describe the visible person's appearance for AI image generation. If no person is visible set detected:false and leave other fields empty.",
            },
          ],
        },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(raw);
    } catch {
      logger.warn("Failed to parse vision JSON, returning fallback");
    }

    const detected = parsed.detected !== false;
    const result = {
      description: (parsed.description as string) ?? "",
      detected,
      traits: {
        age: (parsed.age as string) ?? "",
        gender: (parsed.gender as string) ?? "",
        hair: (parsed.hair as string) ?? "",
        features: (parsed.features as string) ?? "",
      },
    };

    logger.info({ detected, tokens: response.usage?.total_tokens }, "Photo analyzed");
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Analysis failed";
    logger.error({ err }, "Photo analysis failed");
    res.status(500).json({ error: msg });
  }
});

// ---------------------------------------------------------------------------
// POST /photos/generate
//
// TWO PATHS — same cost, very different likeness quality:
//
// PATH A — referenceImageBase64 provided (PREFERRED):
//   Uses openai.images.edit() — the model receives the actual selfie pixels
//   and transforms clothing/setting/background while keeping the face intact.
//   This is fundamentally better than text descriptions because the model
//   sees your real face geometry, not words about it.
//
// PATH B — no reference image (fallback):
//   Text-to-image via openai.images.generate(). Produces the right general
//   appearance (skin, hair) but a different face — unavoidable with text only.
// ---------------------------------------------------------------------------
router.post("/photos/generate", async (req: Request, res: Response) => {
  try {
    const {
      personDescription,
      scenarioId,
      style = "realistic",
      referenceImageBase64,
    } = req.body;

    if (!personDescription || !scenarioId) {
      res.status(400).json({ error: "personDescription and scenarioId are required" });
      return;
    }

    const scenario = SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) {
      res.status(400).json({ error: "Unknown scenarioId" });
      return;
    }

    const styleClause: Record<string, string> = {
      realistic: "ultra-photorealistic, Canon EOS R5, 85mm, natural light",
      cinematic: "cinematic, anamorphic lens, film grain, dramatic color grade",
      dramatic:  "editorial, high contrast, moody, intense atmosphere",
    };

    const quality = style === "dramatic" ? "high" : "medium";

    let imageUrl = "";
    let prompt = "";

    if (referenceImageBase64) {
      // ── PATH A: image editing — face is preserved from the actual photo ──
      //
      // The edit endpoint receives the selfie as input. The model sees the real
      // face and changes only what the prompt asks (clothing, setting, props).
      // Result: your actual face in the scenario, not a lookalike.
      const base64Data = referenceImageBase64.includes(",")
        ? referenceImageBase64.split(",")[1]
        : referenceImageBase64;

      const imageBuffer = Buffer.from(base64Data, "base64");
      const imageFile = await toFile(imageBuffer, "selfie.jpg", { type: "image/jpeg" });

      // Editing prompt focuses on what to CHANGE, not who the person is.
      // Mentioning what to PRESERVE helps the model keep the face intact.
      prompt =
        `Take the person in this photo and transform them into a ${scenario.name}. ` +
        `Scene: ${scenario.promptHint}. ` +
        `IMPORTANT: Preserve their exact face, eyes, nose, mouth, skin tone, and all facial features precisely — do not alter the face at all. ` +
        `Only change: clothing, costume, background, setting, lighting, and props to match the scenario. ` +
        `${styleClause[style] ?? styleClause.realistic}. Sharp focus on face, professional quality.`;

      logger.info({ scenarioId, style, quality, mode: "edit" }, "Generating photo via image edit");

      const editResponse = await openai.images.edit({
        model: "gpt-image-1",
        image: imageFile,
        prompt,
        n: 1,
        size: "1024x1024",
        quality,
      });

      const editData = editResponse.data?.[0];
      if (editData?.b64_json) {
        imageUrl = `data:image/png;base64,${editData.b64_json}`;
      } else if ((editData as { url?: string })?.url) {
        imageUrl = (editData as { url: string }).url;
      }

    } else {
      // ── PATH B: text-to-image fallback — used when no selfie is provided ──
      prompt =
        `Portrait of: ${personDescription}. ` +
        `Depicted as ${scenario.name} — ${scenario.promptHint}. ` +
        `${styleClause[style] ?? styleClause.realistic}. Sharp face, professional photo.`;

      logger.info({ scenarioId, style, quality, mode: "generate" }, "Generating photo via text-to-image");

      const genResponse = await openai.images.generate({
        model: "gpt-image-1",
        prompt,
        n: 1,
        size: "1024x1024",
        quality,
      });

      const genData = genResponse.data?.[0];
      if (genData?.b64_json) {
        imageUrl = `data:image/png;base64,${genData.b64_json}`;
      } else if ((genData as { url?: string })?.url) {
        imageUrl = (genData as { url: string }).url;
      }
    }

    if (!imageUrl) {
      res.status(500).json({ error: "No image returned from generation" });
      return;
    }

    const entry = {
      id: randomUUID(),
      scenarioId,
      scenarioName: scenario.name,
      imageUrl,
      createdAt: new Date().toISOString(),
      prompt,
    };

    gallery.unshift(entry);
    if (gallery.length > 20) gallery.pop();

    logger.info({ id: entry.id, scenarioId }, "Photo generated");
    res.json(entry);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Generation failed";
    logger.error({ err }, "Photo generation failed");
    res.status(500).json({ error: msg });
  }
});

// ---------------------------------------------------------------------------
// POST /photos/gif
// Previous version generated a full second image (same cost as main gen) and
// sent the base64 frame to a text-only model that ignores it — pure waste.
// New approach: return the original frame + a CSS animation descriptor.
// The frontend handles the motion effect with zero additional AI cost.
// If a true second frame is ever needed, generate at 512×512 "low" quality.
// ---------------------------------------------------------------------------
router.post("/photos/gif", async (req: Request, res: Response) => {
  try {
    const { imageUrl, scenarioId } = req.body;

    if (!imageUrl || !scenarioId) {
      res.status(400).json({ error: "imageUrl and scenarioId are required" });
      return;
    }

    // Return the same image as both frames — frontend animates with CSS
    // (zoom-pan, brightness pulse, vignette flicker). Zero AI cost.
    const result = {
      id: randomUUID(),
      gifUrl: imageUrl,           // primary frame for download
      frames: [imageUrl, imageUrl], // frontend animates between these with CSS
    };

    logger.info({ scenarioId }, "GIF frames prepared (CSS animation, no AI cost)");
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "GIF generation failed";
    logger.error({ err }, "GIF generation failed");
    res.status(500).json({ error: msg });
  }
});

router.get("/photos/gallery", (_req, res) => {
  res.json(gallery);
});

export default router;
