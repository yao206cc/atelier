# AGENTS.md
# Personal Art Studio — AI Coding Agent Guidelines

> 本文件是项目的最高级开发规范之一。
>
> 产品需求以 `PRD.md` 为准，本文件负责约束设计质量、工程质量、交互质量、开发流程和交付标准。
>
> 所有参与本项目的 AI Coding Agent 必须遵守本文件。

---

# 1. Project Overview

## 1.1 Product Definition

Personal Art Studio is an AI-powered personalized art creation and e-commerce platform.

The product enables users to transform personal photos, memories, stories, and creative ideas into unique artworks through collaborative AI creation.

Users can then purchase digital artwork or turn their creations into physical products.

Core concept:

**Your Memories. Your Story. Your Art.**

## 1.2 Product Philosophy

This project is NOT:

- A traditional e-commerce template.
- A generic AI image generator.
- A SaaS dashboard.
- A professional image editing application.
- A simple photo-to-product printing website.

This project IS:

- A premium creative studio.
- An emotionally engaging personalized creation experience.
- An AI-assisted art creation platform.
- A commerce-oriented creative brand.

## 1.3 Core Business Flow

Every major product decision must support this flow:

```text
User Discovery
    ↓
Creative Inspiration
    ↓
Start Creation
    ↓
Upload Photos / Share Stories
    ↓
AI Collaborative Creation
    ↓
Artwork Selection & Refinement
    ↓
Artwork Confirmation
    ↓
Product Personalization
    ↓
Add to Cart
    ↓
Checkout
    ↓
Order Completion
```

The ultimate business objective is to convert visitors into paying customers.

A beautiful interface without a complete transaction flow is not a successful implementation.

---

# 2. Agent Operating Principles

## 2.1 Read Before Coding

Before modifying any code:

1. Read this file.
2. Read `PRD.md`.
3. Inspect the existing project structure.
4. Identify the current technology stack.
5. Understand existing components, styles, routes, and conventions.
6. Identify existing reusable functionality.
7. Confirm which features are implemented and which are mocked.

Do not assume the project is empty.

Do not replace existing architecture without a clear reason.

## 2.2 Analyze Before Implementing

For every non-trivial feature:

1. Understand the user requirement.
2. Identify the affected pages and components.
3. Understand the existing state and data flow.
4. Identify dependencies.
5. Define the implementation approach.
6. Implement the feature.
7. Run relevant checks.
8. Report the result.

For larger tasks, provide a short implementation plan before modifying code.

Do not repeatedly ask the user questions about decisions already specified in PRD.md or this document.

If a critical requirement is missing, make a reasonable, reversible assumption and document it.

## 2.3 Do Not Overengineer

Prefer simple, maintainable solutions.

Do not introduce:

- Unnecessary abstraction layers.
- Excessive component fragmentation.
- Multiple competing state management libraries.
- Unnecessary dependencies.
- Premature microservices.
- Complex permission systems without a requirement.
- Generic frameworks for functionality that only has one use case.

Build for the current product requirements while keeping reasonable extension points.

## 2.4 No Fake Functionality

Never present a non-functional interaction as a completed feature.

Every visible interactive element must have a defined behavior.

If a real backend or external service is unavailable:

- Implement a Mock Service.
- Preserve the expected service interface.
- Clearly separate mock and production behavior.
- Display appropriate feedback.
- Do not pretend that a real transaction or AI generation occurred.

## 2.5 Documentation First, Bounded Change

Since 2026-11-30 the written spec leads the code. Read `docs/README.md`; the full
rules, templates and gates are in `docs/DEVELOPMENT-CONVENTIONS.md`.

- **Spec before UI.** No visual change to any page or component until a spec under
  `docs/` says `Status: Approved`. An agent writes and revises specs; only the
  maintainer approves them. Never approve your own, never treat silence as approval.
- **Issue before fix.** For a defect: record it with evidence, decide whether the
  fix is visible to a visitor (then the target state goes into the spec first), fix
  the cause within budget, prove it, close the issue.
- **Build what the spec says.** If the spec turns out to be wrong or incomplete,
  amend it first (it returns to `Draft`) and get it re-approved. Do not improvise in
  code and reconcile the document afterwards.
- **Change budget — no large-scale refactoring.** Restyling the design is the one
  exception. A code fix is the smallest change that removes the defect (≤ 150
  changed lines outside tests). Layers, routes, services, state, dependencies and
  the directory layout change only through their own approved spec.
- **Design authority.** Tokens, type and component rules live in
  `docs/BRAND-DESIGN-SYSTEM.md`. Reference tokens by name; never write a colour
  literal into a component or a page stylesheet.
- **Local gates.** `.githooks/pre-commit` runs `scripts/check-secrets.mjs` and
  `scripts/check-doc-gate.mjs` (install once with `npm run hooks:install`). Never
  commit with `--no-verify`; `DOC_GATE_SKIP` exists for a change that truly has no
  spec and must carry its reason into the commit message.
- **Skills.** Use the skills listed in `docs/AI-SKILLS.md` for the task type. They
  inform execution; they never override an approved token, typeface or rule.

---

# 3. Technology and Architecture Standards

## 3.1 Existing Project Takes Priority

The existing repository is the source of truth.

If the project already uses React, TypeScript, Vite, Ant Design, or another established stack:

- Follow the existing conventions.
- Reuse existing dependencies.
- Avoid unnecessary migrations.
- Do not rebuild the project from scratch.

If the repository is empty, prefer:

- React
- TypeScript
- Vite
- React Router
- Ant Design where appropriate
- A lightweight state management solution when necessary

Do not install additional libraries without a clear reason.

## 3.2 TypeScript Requirements

Use TypeScript throughout the application.

Rules:

- Avoid `any`.
- Define explicit interfaces and types.
- Avoid unnecessary type assertions.
- Keep domain types separate from UI-specific types.
- Prefer discriminated unions for complex state.
- Type all service interfaces.
- Type component props explicitly.

Example:

```ts
export interface Artwork {
  id: string;
  title: string;
  imageUrl: string;
  style: ArtworkStyle;
  status: ArtworkStatus;
  createdAt: string;
  updatedAt: string;
}

export type ArtworkStatus =
  | 'draft'
  | 'creating'
  | 'completed'
  | 'ordered';
```

Do not duplicate the same type definitions across unrelated files.

## 3.3 Recommended Project Structure

Adapt this structure to the existing repository.

```text
src/
├── app/
│   ├── router/
│   ├── providers/
│   └── config/
│
├── components/
│   ├── common/
│   ├── layout/
│   ├── artwork/
│   ├── product/
│   └── feedback/
│
├── features/
│   ├── home/
│   ├── create-studio/
│   ├── gallery/
│   ├── shop/
│   ├── cart/
│   ├── checkout/
│   └── my-creations/
│
├── services/
│   ├── ai/
│   ├── artwork/
│   ├── product/
│   ├── order/
│   └── storage/
│
├── hooks/
├── stores/
├── types/
├── utils/
├── styles/
└── assets/
```

Keep domain logic outside large page components.

Avoid putting all functionality inside `App.tsx`.

## 3.4 Component Design

A component should have a clear responsibility.

Prefer:

- Reusable components for genuinely repeated UI.
- Feature-specific components for business functionality.
- Small, understandable props.
- Explicit state ownership.
- Clear separation between presentation and business logic.

Avoid:

- Giant components containing the entire page.
- Deeply nested conditional rendering.
- Components with excessive unrelated responsibilities.
- Prematurely abstracting one-off visual elements.
- Passing large amounts of unrelated props through many layers.

Do not split every HTML element into a separate component.

The goal is maintainability, not maximizing component count.

---

# 4. Design System and Visual Standards

Visual quality is a major part of the product.

> The authoritative tokens, type scale and component rules are in
> `docs/BRAND-DESIGN-SYSTEM.md`. Where this section and that document differ, that
> document wins. Do not take colour values from anywhere else.

The interface must feel like a premium art and lifestyle brand.

## 4.1 Design Direction

Keywords:

- Premium
- Editorial
- Artistic
- Warm
- Minimal
- Emotional
- Human
- Timeless

The website should feel closer to an independent design studio or premium art brand than a typical SaaS product.

## 4.2 Color System

Use a consistent color system.

The palette is defined once, in `docs/BRAND-DESIGN-SYSTEM.md` §3, and implemented
once, in `src/styles/tokens.css`. The earlier suggested palette was removed because
it disagreed with the PRD and with the built theme.

Rules:

- Avoid excessive saturated colors.
- Avoid neon colors.
- Avoid purple-blue AI gradients.
- Avoid unnecessary gradient backgrounds.
- Avoid using different colors for every section.
- Maintain sufficient contrast.

Colors must be defined centrally.

Do not repeatedly introduce arbitrary hex values in individual components.

## 4.3 Typography

Typography should establish an editorial and premium feeling.

One family, Inter (self-hosted): display at weight 400 with tight tracking, body at
17px/1.6. Hierarchy comes from size, weight and space. The scale is in
`docs/BRAND-DESIGN-SYSTEM.md` §3.2; the rules:

- Clear hierarchy between heading, description, labels, and metadata.
- Comfortable line height.
- Avoid excessively small text.

Do not use too many font families.

Do not rely on font size alone to establish hierarchy. Use weight, spacing, and contrast.

## 4.4 Layout and Spacing

Use a consistent spacing scale.

Suggested base scale:

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;
  --space-9: 96px;
}
```

Rules:

- Maintain generous whitespace.
- Avoid overcrowding.
- Keep content widths readable.
- Use consistent alignment.
- Avoid unnecessary card containers.
- Avoid excessive borders and shadows.
- Prefer clean visual composition over dense information display.

## 4.5 Image Quality

Images are one of the most important parts of this product.

The artwork must be the visual focus.

Rules:

- Use high-quality imagery.
- Maintain consistent aspect ratios within the same collection.
- Avoid stretched images.
- Avoid low-resolution assets.
- Use appropriate object-fit behavior.
- Use meaningful alt text.
- Provide image loading states.
- Provide image error fallbacks.
- Avoid unrelated stock images that damage brand consistency.

Do not use the same image repeatedly to simulate different products.

When actual user-generated artwork is unavailable, use clearly designated demo artwork.

Never present demo artwork as a real customer submission.

## 4.6 Design Consistency

All pages must share:

- Header behavior.
- Navigation conventions.
- Button styles.
- Typography.
- Color tokens.
- Spacing.
- Form styles.
- Modal and drawer conventions.
- Loading and feedback patterns.

Do not independently invent a new design language for each page.

---

# 5. Interaction Design Standards

Interaction quality has higher priority than the number of features.

## 5.1 Every Interaction Must Have a Purpose

Before adding an interaction, ask:

1. What user problem does it solve?
2. What action should the user take?
3. What feedback should the user receive?
4. What happens if the action fails?
5. Does this action help the user complete creation or purchase?

Avoid decorative interactions that do not contribute to the experience.

## 5.2 Interactive Elements

All interactive elements must work.

Examples:

| Element | Required Behavior |
|---|---|
| Navigation | Navigate to the correct page |
| Upload Button | Open file selection |
| Drag & Drop | Accept supported files |
| Style Card | Update selected style |
| Generate Button | Trigger generation service |
| Regenerate | Create another version |
| Artwork Version | Switch the displayed version |
| AI Message Input | Submit a modification request |
| Save | Persist the creation |
| Add to Cart | Update cart state |
| Product Option | Update selection and price |
| Checkout | Start checkout flow |
| Remove | Remove the corresponding item |

Never leave a clickable element without an action.

If a feature is unavailable, disable it or explain its current status.

## 5.3 Interaction Feedback

Every asynchronous action must provide appropriate feedback.

Required states:

- Idle
- Loading
- Success
- Error
- Empty
- Disabled

Examples:

Image upload:
- Uploading.
- Upload completed.
- Invalid format.
- File too large.
- Upload failed.

AI generation:
- Waiting.
- Processing.
- Completed.
- Failed.
- Retry available.

Checkout:
- Processing.
- Success.
- Failure.
- Payment cancelled.

Do not rely solely on browser alerts.

Use consistent toast, inline message, modal, or loading components.

## 5.4 Avoid Unnecessary User Input

Do not force users to fill out large forms.

Prefer conversational guidance.

For example, instead of showing ten mandatory fields:

Ask:

"What makes this moment special?"

Then use AI to identify missing information and ask only relevant follow-up questions.

Users should always be able to skip optional questions.

## 5.5 Mobile Interaction

Mobile is a first-class experience.

Do not simply shrink the desktop interface.

Required:

- Responsive navigation.
- Large touch targets.
- Simple image upload.
- Readable typography.
- Appropriate modal and drawer behavior.
- No horizontal overflow.
- Persistent primary actions where appropriate.
- Artwork preview must remain prominent.

The Create Studio must have an independent mobile interaction strategy.

---

# 6. Create Studio Engineering Rules

Create Studio is the most important feature of the entire product.

Its quality determines whether the product feels valuable.

## 6.1 Core Layout

Desktop:

```text
┌──────────────────────────────────────────────────────────────┐
│ Logo                  Progress                 Save & Exit   │
├──────────────┬──────────────────────────┬────────────────────┤
│              │                          │                    │
│  Materials   │                          │   AI Assistant     │
│              │     Artwork Canvas       │                    │
│  Photos      │                          │   Suggestions      │
│  Story       │                          │                    │
│  Versions    │                          │   User Input       │
│              │                          │                    │
└──────────────┴──────────────────────────┴────────────────────┘
```

This is a conceptual layout, not a mandatory pixel-perfect specification.

## 6.2 Creation State

Creation state must be modeled explicitly.

Suggested domain model:

```ts
export interface CreationProject {
  id: string;
  title: string;

  materials: CreationMaterial[];
  story?: string;
  creativeIdea?: string;

  selectedStyle?: ArtworkStyle;
  selectedVersionId?: string;

  versions: ArtworkVersion[];

  status: CreationStatus;

  createdAt: string;
  updatedAt: string;
}

export interface ArtworkVersion {
  id: string;
  imageUrl: string;
  promptSummary?: string;
  parentVersionId?: string;
  createdAt: string;
}

export type CreationStatus =
  | 'draft'
  | 'generating'
  | 'editing'
  | 'completed'
  | 'failed';
```

Adapt the model as necessary.

Do not use loosely structured objects for the entire creation process.

## 6.3 Version Management

Every generation or modification should produce a new version.

Never overwrite an existing version by default.

Users must be able to:

- View previous versions.
- Switch between versions.
- Compare versions.
- Restore an earlier version.
- Continue creating from a selected version.

Version history must remain associated with the same creation project.

## 6.4 AI Service Abstraction

Do not couple UI components directly to a specific AI provider.

Use a service abstraction.

Example:

```ts
export interface AIArtService {
  understandStory(
    input: StoryInput
  ): Promise<StoryAnalysis>;

  recommendStyles(
    input: StyleRecommendationInput
  ): Promise<ArtworkStyle[]>;

  generateArtwork(
    input: GenerateArtworkInput
  ): Promise<ArtworkVersion>;

  editArtwork(
    input: EditArtworkInput
  ): Promise<ArtworkVersion>;
}
```

Implementations can include:

```text
services/ai/
├── ai-art.service.ts
├── mock-ai-art.service.ts
└── real-ai-art.service.ts
```

The UI should depend on the interface, not the implementation.

## 6.5 Mock Service Rules

Mock services must behave like real asynchronous services.

Requirements:

- Simulate reasonable processing time.
- Return structured results.
- Support success and failure.
- Support retries.
- Preserve version relationships.
- Avoid random, inconsistent results on every render.

Mock data must be deterministic where practical.

Use a clear environment configuration to switch between mock and real implementations.

Never expose private AI API keys in frontend code.

Real AI requests should go through a secure backend or server-side service.

## 6.6 Prompt and Context Preservation

When modifying an artwork, preserve the user's confirmed creative decisions whenever possible.

Examples:

- Main subject.
- Facial or pet characteristics.
- Selected style.
- Important background elements.
- Color direction.
- Text and dates.

The AI should modify the requested area or characteristic without unnecessarily changing the entire composition.

If the underlying image generation service cannot guarantee precise editing, communicate this limitation through the experience rather than promising pixel-perfect edits.

---

# 7. Commerce and Order Standards

## 7.1 Product Data

Products should use structured data.

Example:

```ts
export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;

  category: ProductCategory;

  basePrice: number;
  currency: 'GBP';

  images: string[];

  variants: ProductVariant[];

  supportsPersonalization: boolean;
}
```

Prices should be stored as integer minor units where appropriate to avoid floating-point calculation errors.

## 7.2 Artwork and Product Relationship

A product customized with an artwork must retain the relationship between:

- Creation project.
- Selected artwork version.
- Product.
- Product variant.
- Personalization configuration.

A cart item must not contain only a generic product ID.

Example:

```ts
export interface CartItem {
  id: string;

  productId: string;
  variantId: string;

  creationId?: string;
  artworkVersionId?: string;

  quantity: number;
  unitPrice: number;
}
```

The final structure should account for product-specific personalization and pricing.

## 7.3 Pricing

Do not hardcode prices throughout UI components.

Use a centralized pricing source.

Requirements:

- Product base price.
- Variant price adjustment.
- Quantity.
- Shipping cost.
- Final total.

The backend must be authoritative for actual checkout pricing.

Frontend calculations are for preview only.

## 7.4 Cart Persistence

Cart state should survive navigation and refreshes.

For a prototype, local persistence may be sufficient.

For production, cart and order data should be stored securely.

## 7.5 Checkout

Never simulate a successful real payment.

Demo checkout must be clearly identified as a demo.

Production payment must use a trusted payment provider.

Never store card details directly in the application.

---

# 8. State Management and Data Flow

## 8.1 State Ownership

Keep state close to where it is used.

Use local component state for local UI behavior.

Use shared state for cross-page business data such as:

- Current creation.
- Artwork history.
- Cart.
- User session.

Avoid putting every UI value into global state.

## 8.2 Separate Business State from UI State

Examples:

Business state:
- Selected artwork.
- Product variant.
- Cart contents.
- Creation status.

UI state:
- Modal visibility.
- Active tab.
- Hover state.
- Expanded section.

Do not mix these unnecessarily.

## 8.3 Data Persistence

Use appropriate persistence for each data type.

| Data | Prototype | Production |
|---|---|---|
| Temporary UI state | Component state | Component state |
| Creation draft | Local storage / IndexedDB | Backend database |
| Artwork images | Mock assets | Object storage |
| Cart | Local persistence | Backend |
| Orders | Mock service | Backend |
| User account | Mock authentication | Secure authentication |

Do not treat local storage as a production database.

Do not store sensitive personal data or large image binaries directly in local storage.

---

# 9. Accessibility and Internationalization

## 9.1 Accessibility

Follow basic WCAG accessibility principles.

Requirements:

- Semantic HTML.
- Keyboard navigation.
- Visible focus states.
- Proper labels.
- Accessible form errors.
- Sufficient color contrast.
- Alt text for meaningful images.
- Accessible dialogs and modals.
- Appropriate button semantics.

Do not use clickable `div` elements when a button or link is appropriate.

## 9.2 Language

The primary target market is the UK.

Default public-facing website language: English.

However:

- AI input should support natural-language interaction.
- Do not assume all users speak English.
- Avoid hardcoding all UI text in components.
- Keep text organized for future localization.
- Use GBP as the initial currency.

---

# 10. Performance Standards

The website is image-heavy, so performance matters.

Requirements:

- Use optimized images.
- Avoid loading all artwork images immediately.
- Use lazy loading for below-the-fold content.
- Define image dimensions to reduce layout shifts.
- Avoid unnecessary re-renders.
- Avoid unnecessary large dependencies.
- Keep route loading efficient.
- Provide loading placeholders.
- Avoid blocking the interface during AI generation.

The Create Studio must remain interactive while asynchronous generation is processing.

A user should be able to inspect previous versions or navigate appropriate areas without the entire interface freezing.

---

# 11. Security and Privacy

Users may upload private photographs and sensitive personal stories.

Treat all uploaded materials as private by default.

Requirements:

- Validate file type and file size.
- Do not trust file extensions alone.
- Avoid exposing storage URLs unnecessarily.
- Do not expose API keys.
- Do not log sensitive user stories.
- Do not publish uploaded materials without explicit authorization.
- Provide a clear deletion strategy.
- Define retention periods.
- Use secure authentication when implemented.
- Verify ownership of creations before allowing access.

Public Gallery submissions must require explicit user consent.

Never use private user uploads as marketing materials without permission.

---

# 12. Testing and Quality Assurance

## 12.1 Required Checks

Before considering a feature complete:

- TypeScript type checking.
- Linting.
- Production build.
- Relevant unit tests.
- Relevant interaction tests.
- Responsive layout inspection.

Do not ignore build errors.

Do not suppress TypeScript errors just to make the build pass.

## 12.2 Core User Journey Testing

The following scenario must be tested end-to-end:

```text
Visit Home
  ↓
Open Create Studio
  ↓
Upload Photo
  ↓
Enter Story
  ↓
Choose Style
  ↓
Generate Artwork
  ↓
Select Version
  ↓
Submit Modification
  ↓
View New Version
  ↓
Restore Previous Version
  ↓
Confirm Artwork
  ↓
Select Product
  ↓
Preview Product
  ↓
Select Variant
  ↓
Add to Cart
  ↓
Checkout
```

The test should verify both visual behavior and underlying state.

## 12.3 Responsive Testing

At minimum, inspect:

- Desktop: 1440px.
- Laptop: 1280px.
- Tablet: 768px.
- Mobile: 390px.
- Small mobile: 360px.

Check:

- Navigation.
- Artwork canvas.
- Upload controls.
- AI conversation.
- Product cards.
- Product preview.
- Cart.
- Checkout.

Do not assume responsive behavior is correct because CSS media queries exist.

---

# 13. Common AI Coding Mistakes to Avoid

The following implementation patterns are prohibited unless explicitly justified.

## 13.1 Generic SaaS Appearance

Avoid:
- Purple gradients.
- Dashboard-style layouts.
- Excessive rounded cards.
- Dense statistics panels.
- Generic AI assistant visuals.

The product is an art brand, not a SaaS dashboard.

## 13.2 Static Demo Mistaken for a Product

Avoid:
- Buttons without handlers.
- Fake upload behavior.
- Fake generation behavior.
- Hardcoded success messages.
- Non-persistent cart.
- Checkout that always succeeds.
- Fake customer reviews.

## 13.3 Overly Complicated Creation Process

Avoid:
- Too many mandatory steps.
- Too many style options.
- Excessive configuration fields.
- Requiring users to understand prompts.
- Forcing users to finish in one session.

## 13.4 Poor State Management

Avoid:
- Duplicated creation state.
- Lost versions after navigation.
- Overwriting artworks.
- Cart items disconnected from their artwork.
- Hardcoded product data inside components.
- Uncontrolled asynchronous updates.

## 13.5 Poor Responsive Design

Avoid:
- Simply shrinking desktop layouts.
- Fixed-width canvas containers.
- Horizontal overflow.
- Tiny touch targets.
- AI chat panels that consume the entire mobile viewport.

---

# 14. Development Workflow

Follow this workflow for all significant tasks.

## Step 1: Understand

Inspect:
- PRD.md
- AGENTS.md
- `docs/README.md`, then the spec for the task; the relevant skill in `docs/AI-SKILLS.md`
- Existing code
- Relevant components
- Existing services

## Step 2: Plan

Identify:
- Required changes.
- Affected modules.
- State changes.
- Reusable components.
- Potential risks.

## Step 3: Implement

Implement the smallest complete solution.

Avoid unrelated refactoring.

## Step 4: Verify

Run:
- Type checking.
- Lint.
- Build.
- Relevant tests.

Inspect the actual UI when possible.

## Step 5: Report

After completing the task, report:

1. What was implemented.
2. Which files were changed.
3. What was tested.
4. Whether the build passed.
5. Any remaining limitations.
6. Any mocked functionality.

Never claim a test passed if it was not executed.

---

# 15. Definition of Done

A feature is complete only when all applicable conditions are satisfied.

### Product
- Matches the PRD.
- Solves the intended user problem.
- Supports the expected user journey.

### Design
- Follows the design system.
- Matches the brand direction.
- Has appropriate responsive layouts.
- Handles loading, empty, error, and success states.

### Engineering
- Has clear component responsibilities.
- Uses appropriate TypeScript types.
- Does not introduce unnecessary dependencies.
- Keeps business logic outside presentation components where appropriate.

### Interaction
- All visible controls work.
- State updates correctly.
- User receives appropriate feedback.
- Navigation and persistence work as expected.

### Quality
- The governing spec was `Approved` before code was written, and its Evidence
  section is filled in.
- No known critical console errors.
- Type checking passes.
- Production build passes.
- Relevant tests pass.
- No fake production behavior.

---

# 16. Priority Rules

When requirements conflict, use this priority:

1. User safety, security, and privacy.
2. Core business correctness.
3. PRD requirements.
4. User experience and interaction quality.
5. Design system consistency.
6. Maintainability.
7. Performance optimization.
8. Optional enhancements.

Do not sacrifice core transaction correctness for visual effects.

Do not sacrifice the core creative experience for unnecessary features.

---

# 17. Final Instruction to AI Coding Agents

You are not simply generating frontend pages.

You are helping build a real consumer product and commercial art brand.

Think like:

- A product designer.
- A senior frontend engineer.
- A UX specialist.
- An e-commerce product architect.
- A quality-focused developer.

Before implementing a feature, consider its impact on the complete customer journey.

Prioritize:

**Aesthetic Quality + Creative Experience + Transaction Conversion + Engineering Reliability**

The most important success criterion:

A new visitor should be able to understand the product, feel inspired to create something personal, collaborate with AI to produce a satisfying artwork, and confidently purchase the final product.

Build a product people want to use and are willing to pay for—not merely a website that looks finished.
