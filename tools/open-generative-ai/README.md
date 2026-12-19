# Open Generative AI for BARrel TENDER

Upstream source: https://github.com/Anil-matcha/Open-Generative-AI

This directory is an integration reference, not a mirrored copy of upstream source. The GitHub connection available for this session has read-only access to the upstream repository and does not expose a repository-fork/import operation. A true copy should be created by forking the repository to the BARrel TENDER GitHub account, then cloning it with submodules.

## Clone the upstream source

```bash
git clone --recurse-submodules https://github.com/Anil-matcha/Open-Generative-AI.git
cd Open-Generative-AI
npm run setup
```

The upstream project uses nested workspace packages and git submodules. Do not skip `--recurse-submodules` or the setup script.

## Set up as a BARrel TENDER-owned repository

Recommended destination repository name: `barrel-tender-ai-studio`.

1. In GitHub, open the upstream repository and use **Fork** to create a fork under the BARrel TENDER GitHub account.
2. Clone the new fork with `git clone --recurse-submodules <your-fork-url>`.
3. Retain the upstream MIT license and attribution.
4. Review the upstream README for API providers and environment configuration. Store provider keys as deployment secrets. Never commit keys.
5. Deploy the fork as a separate Vercel project. Keep it separate from the customer-facing BARrel TENDER storefront.

## BARrel TENDER first creative brief

See [the reel production brief](../../creative/OPEN-GENERATIVE-AI-REPLICA-NOTES.md) for the 20–25 second Mumbai house-party concept, shot breakdown, visual guardrails and production checks.
