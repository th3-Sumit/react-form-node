# Examples

The repository includes a working playground at `/` with builder and renderer views. Built-in templates cover contact, student registration and admission, institute onboarding, course enrollment, invoice line items, and advanced layouts. You can open a template in the editor and export its schema JSON.

The following pages show the full source-generated schema, field names, and a renderer example for each bundled template:

- [Contact form](/docs/examples/contact), [Student registration](/docs/examples/student-registration), and [Student admission](/docs/examples/student-admission)
- [Institute onboarding](/docs/examples/institute-onboarding) and [Mentor onboarding](/docs/examples/mentor-onboarding)
- [Job application](/docs/examples/job-application) and [Customer feedback](/docs/examples/customer-feedback)
- [Course enrollment](/docs/examples/course-enrollment), [Invoice](/docs/examples/invoice), and [Advanced layout](/docs/examples/advanced-layout)

## Contact form

Use the built-in Contact Form template, or create a small schema programmatically:

```ts
import { createSchema, createDefaultRegistry, createNodeFromRegistry } from "react-form-node";

const registry = createDefaultRegistry();
const contact = createSchema({ name: "Contact" });
contact.nodes.push(createNodeFromRegistry(registry, "text", { fieldName: "name", props: { label: "Name" } }));
contact.nodes.push(createNodeFromRegistry(registry, "email", { fieldName: "email", props: { label: "Email" } }));
contact.nodes.push(createNodeFromRegistry(registry, "textarea", { fieldName: "message", props: { label: "Message" } }));
```

Render it with `<FormRenderer schema={contact} onSubmit={saveResponse} />`. A response has keys `name`, `email`, and `message`. Add validation rules in the builder or through node `validation` before publishing.

## More use cases

- Student registration: use the built-in registration or admission template and save each response to your student service.
- Institute onboarding: use a multi-step template and review step; store draft values separately if needed.
- Job application: combine text fields, select fields, and `onUpload` for a résumé.
- CRM lead management: use registered data sources for status or owner choices.
- Course enrollment: use dependent dropdown loaders and server-side enrollment checks.
- Invoice: inspect the bundled invoice template for a repeater with calculated values.
- Custom theme: edit `schema.settings.theme` or use the builder's form appearance panel.

Templates supply starting schemas, not API endpoints or storage. Review field names and validation before using one in production.
