# Where this comes from

Impeccable 4.13.1 by Paul Bakaus, copied from https://github.com/pbakaus/impeccable at commit 63469aa
(the repository's `.claude/skills/impeccable` and `.claude/agents/impeccable-*.md`). Licensed under Apache 2.0:
see LICENSE and NOTICE.md in this folder.

Not included on purpose: the repository's `.claude/settings.json` hooks, which run the Impeccable engine on every
session start, every file edit and every reply. Without them, the engine only runs when the skill is used
(`/impeccable polish`, `/impeccable audit`, …). To add them, see reference/hooks.md.

To update, copy the same two locations from a newer commit and update the version and commit above.
