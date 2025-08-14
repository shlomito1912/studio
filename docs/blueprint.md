# **App Name**: ContextMind

## Core Features:

- Contextual Task Enrichment: Capture and analyze the current context (time of day, location, active application) to enrich user tasks; this feature uses a tool to decide when and whether to incorporate the context in a task.
- AI Task Interpreter: Utilize generative AI to interpret task descriptions and convert them into structured actions. The LLM uses a tool to fill missing details required to complete the tasks.
- Task Input UI: Provide a user interface for capturing tasks, with fields for description, context, and desired action. This view uses NextJS forms with Typescript.
- Task List Display: Display tasks in a list format, sorted by relevance and contextual priority; allows the user to mark the tasks as complete or reschedule them.  The display of tasks uses an infinite list (react-window) to support many thousands of tasks efficiently.
- Task Export: Task export to common formats (ICS, CSV, Text) to allow data migrations and backup. Supports customized export templates.

## Style Guidelines:

- Primary color: Vibrant blue (#29ABE2) to evoke focus and clarity.
- Background color: Light gray (#F0F0F0) to provide a neutral, comfortable base.
- Accent color: Soft green (#90EE90) for positive actions and feedback.
- Body and headline font: 'Inter', a sans-serif for clean and modern readability.
- Use simple, line-based icons to represent task categories and actions.
- Maintain a clean, single-column layout to focus user attention. Max width for content is 800px.
- Use subtle animations to indicate state changes and provide feedback.