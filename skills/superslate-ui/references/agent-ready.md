# Make an Interface Agent-Ready

Every interactive `@superslate/ui` primitive automatically joins the runtime agent registry on mount.

## Checklist

1. **Give every control a clear, unique accessible name.**
   - Use `Field.Label` for `Input`, `Textarea`, `Select`, `Combobox`, `NumberInput`, and `TagsInput`.
   - Pass `label` or `aria-label` on `Switch`, `Checkbox`, `RadioGroup`, `Slider`, `PinInput`, `Tabs.Root`, `Accordion.Root`, and `Command`.
   - For repeating rows (like team member lists), put `data-agent-row` on each row container so `{ ref: "Maya Lin", action: "press", args: ["Remove member"] }` resolves unambiguously.
   - Put `aria-label` on `<section>` or `<fieldset><legend>` when two controls share a label (so `"Billing > Auto renew"` disambiguates).

2. **Use `@superslate/ui` primitives instead of bare HTML controls.**
   - Prefer `Button`, `Input`, `Textarea`, `Select`, `Combobox`, `Switch`, `Checkbox` over plain `<button>`/`<input>` so `agent.snapshot()` sees them.

3. **Mark safety boundaries with the 3 DOM attributes.**
   - `data-agent-confirm="<what it does>"` on destructive/consequential controls (put it on the confirming `<AlertDialog.Action>` button or destructive `<Menu.Item>`, not only on the opener).
   - `data-agent-secret` on sensitive inputs (API keys, secrets). `<Input type="password">` and `<PinInput otp>` are automatically redacted as `"[redacted]"`.
   - `data-agent-hidden` on internal debug panels or regions agents must not read or mutate.

4. **Connect the bridge (in-app copilot or WebMCP).**
   ```ts
   import {createAgent, agentTools, registerTools, createHistory} from '@superslate/ui/agent'

   const agent = createAgent({
     allow: step => !step.confirm || window.confirm(step.confirm),
   })

   // Expose to WebMCP-capable browsers (safe no-op if unsupported):
   const unregister = registerTools(agent, {allow: () => true})

   // Track and undo agent edits independently of human edits:
   const history = createHistory(agent)
   await history.undoSource('agent')
   ```
