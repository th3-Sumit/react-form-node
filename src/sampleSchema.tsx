import { createSchema, createNode, NODE_TYPES } from "./index";

const schema = createSchema({
  name: "Student Registration",

  description: "Register a new student",

  settings: {
    styles: { padding: 12, gap: 8 },
    responsive: {
      tablet: { styles: { padding: 20, gap: 12 } },
      desktop: { styles: { padding: 32, gap: 16 } },
    },
    theme: {
      primaryColor: "#0d9488",
      borderRadius: 8,
    },
  },
});

schema.nodes = [
  createNode({
    type: NODE_TYPES.SECTION,
    category: "layout",
    name: "Registration Section",

    styles: {
      root: {
        padding: 24,
        borderRadius: 12,
        backgroundColor: "#ffffff",
      },
    },

    children: [
      createNode({
        type: NODE_TYPES.HEADING,
        category: "content",

        props: {
          text: "Student Registration",
          level: 2,
        },
      }),

      createNode({
        type: NODE_TYPES.PARAGRAPH,
        category: "content",

        props: {
          text: "Please fill in your personal details.",
        },
      }),

      createNode({
        type: NODE_TYPES.GRID,
        category: "layout",

        props: { columns: 1 },

        styles: {
          root: {
            display: "grid",
            gap: 8,
          },
        },

        responsive: {
          tablet: {
            props: { columns: 2 },
            styles: {
              root: {
                gap: 12,
              },
            },
          },
          desktop: { props: { columns: 3 }, styles: { root: { gap: 16 } } },
        },

        children: [
          createNode({
            type: NODE_TYPES.TEXT,
            category: "field",
            fieldName: "first_name",
            defaultValue: "",

            props: {
              label: "First Name",
              placeholder: "Enter first name",
            },

            validation: [
              {
                id: "first_name_required",
                type: "required",
                message: "First name is required",
              },
            ],
          }),

          createNode({
            type: NODE_TYPES.TEXT,
            category: "field",
            fieldName: "last_name",
            defaultValue: "",

            props: {
              label: "Last Name",
              placeholder: "Enter last name",
            },
          }),

          createNode({
            type: NODE_TYPES.EMAIL,
            category: "field",
            fieldName: "email",
            defaultValue: "",

            props: {
              label: "Email Address",
              placeholder: "Enter email address",
            },

            validation: [
              {
                id: "email_required",
                type: "required",
                message: "Email is required",
              },
              {
                id: "email_format",
                type: "email",
                message: "Enter a valid email",
              },
            ],
          }),

          createNode({
            type: NODE_TYPES.TEXT,
            category: "field",
            fieldName: "phone",
            defaultValue: "",

            props: {
              label: "Phone Number",
              placeholder: "Enter phone number",
              inputMode: "tel",
            },
          }),
          createNode({ type: NODE_TYPES.TEXT, category: "field", fieldName: "city", props: { label: "City" } }),
          createNode({ type: NODE_TYPES.TEXT, category: "field", fieldName: "state", props: { label: "State" } }),
        ],
      }),

      createNode({
        type: NODE_TYPES.BUTTON,
        category: "action",

        props: {
          label: "Register",
        },

        styles: {
          root: {
            backgroundColor: "#0d9488",
            color: "#ffffff",
            padding: "12px 24px",
            borderRadius: 8,
          },
        },

        responsive: { mobile: { styles: { root: { width: "100%" } } }, tablet: { styles: { root: { width: "auto" } } } },

        events: {
          click: [
            {
              id: "submit_action",
              type: "submit",
              validate: true,
            },
          ],
        },
      }),
      createNode({ type: NODE_TYPES.PARAGRAPH, category: "content", props: { text: "Our team will contact you after submission." }, responsive: { mobile: { hidden: true } } }),
    ],
  }),
];

export default schema;
