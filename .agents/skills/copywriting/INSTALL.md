# Install Copywriting Skill: Write Clearer Marketing Copy (Cross-Agent Guide)

Copy the `copywriting/` folder into your coding agent's skills directory.

## 1. Google Antigravity

- **Project-scoped (recommended)**: place `copywriting/` at `.agents/skills/copywriting/` in your repository root (verified against Antigravity CLI 1.5.21 and built-in `agy-customizations/SKILL.md`).
- **Global (machine-wide)**: place `copywriting/` at `~/.gemini/config/skills/copywriting/` (documented in built-in `agy-customizations/SKILL.md`; machine-global reload not live-tested in this build).

## 2. Claude Code

- **Project-scoped**: place `copywriting/` at `.claude/skills/copywriting/` (docs: https://code.claude.com/docs/en/skills).
- **Global**: place `copywriting/` at `~/.claude/skills/copywriting/` (docs: https://code.claude.com/docs/en/skills).

## 3. OpenAI Codex / Cursor (Not Locally Live-Tested)

- **OpenAI Codex**: place `copywriting/` at `.agents/skills/copywriting/` (docs: https://developers.openai.com/codex/skills; not locally live-tested by this package).
- **Cursor**: reference `copywriting/SKILL.md` from `.cursor/rules/` or `AGENTS.md` (not locally live-tested; confirm discovery path in Cursor docs: https://docs.cursor.com/context/rules).

## 4. Verify Installation (Read-Only)

Run `scripts/verify.sh` using the directory where you installed `copywriting`:

```bash
# Antigravity / Codex project install:
bash .agents/skills/copywriting/scripts/verify.sh

# Antigravity global install:
bash ~/.gemini/config/skills/copywriting/scripts/verify.sh

# Claude Code project install:
bash .claude/skills/copywriting/scripts/verify.sh

# Claude Code global install:
bash ~/.claude/skills/copywriting/scripts/verify.sh
```
