import {
  createSchema,
  createDefaultRegistry,
  createNodeFromRegistry,
  addNode,
} from "../index";

export const registry = createDefaultRegistry();

export const createDemoSchema = () => {
  let schema = createSchema({
    name: "Student Registration",
  });

  const section = createNodeFromRegistry(registry, "section", {
    id: "personal_section",

    props: {
      title: "Student Registration",

      description: "Please provide your personal information.",
    },
  });

  schema = addNode(schema, section);

  const grid = createNodeFromRegistry(registry, "grid", {
    id: "personal_grid",

    props: {
      columns: 2,
    },
  });

  schema = addNode(schema, grid, {
    parentId: section.id,
  });

  const fields = [
    {
      type: "text",
      fieldName: "first_name",
      label: "First Name",
      placeholder: "Enter first name",
    },
    {
      type: "text",
      fieldName: "last_name",
      label: "Last Name",
      placeholder: "Enter last name",
    },
    {
      type: "email",
      fieldName: "email",
      label: "Email Address",
      placeholder: "Enter email address",
    },
    {
      type: "text",
      fieldName: "phone",
      label: "Phone Number",
      placeholder: "Enter phone number",
    },
    {
      type: "text",
      fieldName: "city",
      label: "City",
      placeholder: "Enter city",
    },
    {
      type: "text",
      fieldName: "state",
      label: "State",
      placeholder: "Enter state",
    },
  ];

  fields.forEach((field) => {
    const node = createNodeFromRegistry(registry, field.type, {
      fieldName: field.fieldName,

      props: {
        label: field.label,
        placeholder: field.placeholder,
      },
    });

    schema = addNode(schema, node, {
      parentId: grid.id,
    });
  });

  const submitButton = createNodeFromRegistry(registry, "button", {
    props: {
      label: "Submit Registration",
      buttonType: "submit",
    },
  });

  schema = addNode(schema, submitButton, {
    parentId: section.id,
  });

  return schema;
};
