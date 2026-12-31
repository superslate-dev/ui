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
   ```tsx
   import * as React from 'react'
   import {createAgent, registerTools} from '@superslate/ui/agent'

   export function AgentBridge() {
     React.useEffect(() => {
       const agent = createAgent({
         allow: step => !step.confirm || window.confirm(step.confirm),
       })
       const unregister = registerTools(agent)
       return () => {
         unregister()
         agent.destroy()
       }
     }, [])

     return null
   }
   ```
   - Mount it once. `registerTools` does nothing in browsers without WebMCP.
   - `createAgent({allow})` is the only place that approves marked steps. `registerTools(agent, {allow})` can only refuse more, so leave it out unless WebMCP needs tighter rules than your own copilot.
   - Use `createHistory(agent)` and `history.undoSource('agent')` to undo only the agent's edits.

5. **Make results readable.** `act` reports what the page shows, so show it with components the bridge can read.
   - Put errors in `Field.Error`, or set `aria-invalid`. A press that produces field errors returns `ok: false` with an `invalid` list.
   - Set `isLoading` on the button while saving. `act` waits for it.
   - Announce outcomes with `toaster` or `Alert`, using string titles. They come back in `messages`.
