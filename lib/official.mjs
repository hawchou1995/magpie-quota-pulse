import {readFileSync} from "node:fs";
import {validateSignals} from "./signals.mjs";
export const official={
  "codex": [
    {
      "url": "https://help.openai.com/en/articles/20001498-how-resets-work-in-codex"
    },
    {
      "url": "https://help.openai.com/en/articles/20001753-skydive-holiday-promo"
    }
  ],
  "claude": [
    {
      "url": "https://support.claude.com/en/articles/19096155-holiday-2026-usage-promotion"
    }
  ],
  "kimi": [
    {
      "url": "https://www.kimi.com/code/docs/en/kimi-code/membership.html"
    }
  ],
  "grok": [
    {
      "url": "https://docs.x.ai/x-subscription/pricing"
    }
  ],
  "deepseek": [
    {
      "url": "https://api-docs.deepseek.com/quick_start/rate_limit/"
    },
    {
      "url": "https://api-docs.deepseek.com/quick_start/pricing/"
    }
  ],
  "gemini": [
    {
      "url": "https://support.google.com/gemini/answer/16275805"
    },
    {
      "url": "https://aistudio.google.com/docs/rate-limits"
    }
  ],
  "antigravity": [
    {
      "url": "https://antigravity.google/docs/plans"
    },
    {
      "url": "https://antigravity.google/docs/cli/commands/usage/"
    }
  ],
  "minimax": [
    {
      "url": "https://platform.minimax.io/docs/m-plan/faq"
    }
  ],
  "glm": [
    {
      "url": "https://docs.z.ai/devpack/overview"
    },
    {
      "url": "https://docs.bigmodel.cn/cn/terms/credits-pack"
    }
  ],
  "qwen": [
    {
      "url": "https://www.alibabacloud.com/help/zh/model-studio/coding-plan"
    },
    {
      "url": "https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview"
    }
  ],
  "copilot": [
    {
      "url": "https://docs.github.com/en/copilot/reference/copilot-billing/license-changes"
    }
  ],
  "ollama": [
    {
      "url": "https://ollama.com/pricing"
    }
  ],
  "openrouter": [
    {
      "url": "https://openrouter.ai/docs/api_reference/limits"
    }
  ],
  "workbuddy": [
    {
      "url": "https://www.workbuddy.ai/docs/workbuddy/pricing"
    },
    {
      "url": "https://www.workbuddy.ai/docs/workbuddy/check-in-credits"
    }
  ],
  "trae": [
    {
      "url": "https://www.trae.ai/pricing"
    }
  ],
  "volcengine": [
    {
      "url": "https://docs.volcengine.com/docs/ark/coding-plan-personal-faq?lang=zh"
    }
  ],
  "stepfun": [
    {
      "url": "https://platform.stepfun.com/docs/zh/step-plan/pricing"
    }
  ],
  "opencode": [
    {
      "url": "https://opencode.ai/docs/console/go/"
    }
  ],
  "cursor": [
    {
      "url": "https://prod.cursor.com/docs/account/teams/pricing"
    }
  ]
};
export const verifiedAt="2026-12-24";
export const officialRegistry=JSON.parse(readFileSync(new URL("../data/official-events.json",import.meta.url),"utf8"));
export const officialEvents=officialRegistry.events;
export const reportedSignals=validateSignals(officialRegistry.signals);
