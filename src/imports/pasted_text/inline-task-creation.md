Redesign the task creation flow inside this Meeting Notes editor to eliminate layout gaps and ensure all inserted content appears directly within the main writing canvas.

Current issue to fix:

* When clicking “Add Task”, a separate input field appears below the editor, creating a large empty gap.
* The generated task template is inserted below the input field instead of inside the main notes area.
* This breaks the mental model of the editor and makes the experience feel disconnected and form-based.

Goal:
All actions (task, decision, summary, etc.) should insert content directly into the main editor canvas at the cursor position or top of the document if empty. The editor should feel like a continuous, living document — not a form + output system.

---

UPDATED INTERACTION MODEL

1. Remove external task input row entirely:

* Delete the “Enter task name…” input and Add/Cancel buttons.
* No UI should exist outside the main editor for creating content.

2. Insert tasks directly into the editor:

When user clicks:

* “Task” in toolbar
  OR
* “/task” command
  OR
* smart suggestion chip

Then:

If editor is empty:

* Replace “Start typing…” placeholder immediately with:
  ☐ Untitled task

If editor has content:

* Insert new task at cursor position
* If no cursor, insert at end of document

---

3. Inline editing behavior:

After insertion:

* Cursor is automatically focused inside the task text
* Placeholder text: “Untitled task”
* User types directly, no extra step

---

4. Layout fix (remove large gap):

* The editor should always collapse to content height
* No reserved empty vertical space
* No secondary sections below editor
* Content grows naturally as user types

---

5. Maintain clean canvas structure:

Final layout should be:

[ Meeting Title ]

[ Main editor canvas (everything happens here) ]

No separate:

* task input rows
* template sections
* duplicated content zones

---

6. Visual behavior of inserted task:

Style:

* Checkbox (16px)
* Text inline with editor typography
* Same spacing as normal paragraph
* Subtle hover highlight
* No card UI, no heavy container

---

7. Optional enhancement:

If triggered from empty state:

* Animate insertion (fade in + slight upward motion, 150ms)
* Makes the system feel responsive and alive

---

FINAL PRINCIPLE

The editor is the only source of truth.

Do not create:

* secondary input areas
* detached UI flows
* duplicated content regions

Everything must happen inline, inside the canvas, exactly where the user is thinking and typing.

The experience should feel like:
“I clicked something, and it appeared exactly where I’m working.”

Make the editor feel continuous, immediate, and frictionless.
