import type { AnyFormNode, FormSchema, NodeAction } from "../../types";
import { generateId } from "../../generateId";
import { validateSchema } from "../schema";
import { addNode } from "../engine";
import { createSchema } from "../schema";
import { createDefaultRegistry, createNodeFromRegistry } from "../registry";

export interface FormTemplate { id: string; name: string; description?: string; category?: string; tags?: string[]; schema: FormSchema }
export interface TemplateRegistry {
  register: (template: FormTemplate) => void;
  unregister: (id: string) => boolean;
  get: (id: string) => FormTemplate | undefined;
  getAll: () => FormTemplate[];
  getByCategory: (category: string) => FormTemplate[];
}

export const createTemplateRegistry = (initial: FormTemplate[] = []): TemplateRegistry => {
  const templates = new Map<string, FormTemplate>();
  const register = (template: FormTemplate) => {
    if (!template.id.trim() || !template.name.trim() || !validateSchema(template.schema).valid)
      throw new Error("Template must have an ID, name and valid schema.");
    templates.set(template.id, structuredClone(template));
  };
  initial.forEach(register);
  const clone = (template?: FormTemplate) => template ? structuredClone(template) : undefined;
  return { register, unregister: (id) => templates.delete(id), get: (id) => clone(templates.get(id)),
    getAll: () => [...templates.values()].map((item) => clone(item)!),
    getByCategory: (category) => [...templates.values()].filter((item) => item.category === category).map((item) => clone(item)!) };
};

export const instantiateTemplate = (template: FormTemplate): FormSchema => {
  const copy = structuredClone(template.schema);
  const ids = new Map<string, string>();
  const collect = (nodes: AnyFormNode[]) => nodes.forEach((node) => {
    ids.set(node.id, generateId("node"));
    if (node.children) collect(node.children);
  });
  collect(copy.nodes);
  const remapActions = (events: Record<string, NodeAction[] | undefined> | undefined) => {
    if (!events) return;
    for (const actions of Object.values(events)) for (const action of actions ?? []) {
      action.id = generateId("action");
      if (action.type === "goToStep" && typeof action.payload?.stepId === "string")
        action.payload.stepId = ids.get(action.payload.stepId) ?? action.payload.stepId;
    }
  };
  const remap = (nodes: AnyFormNode[]) => nodes.forEach((node) => {
    const oldId = node.id;
    node.id = ids.get(oldId)!;
    if (node.category === "field") node.validation?.forEach((rule) => { rule.id = generateId("rule"); });
    node.conditions?.forEach((rule) => { rule.id = generateId("condition"); });
    remapActions(node.events);
    if (typeof node.props.defaultTabId === "string") node.props.defaultTabId = ids.get(node.props.defaultTabId) ?? node.props.defaultTabId;
    if (Array.isArray(node.props.defaultExpandedIds)) node.props.defaultExpandedIds = node.props.defaultExpandedIds.map((id) =>
      typeof id === "string" ? ids.get(id) ?? id : id);
    if (node.children) remap(node.children);
  });
  remap(copy.nodes);
  remapActions(copy.events);
  copy.id = generateId("form");
  if (copy.settings.multiStep?.initialStepId) copy.settings.multiStep.initialStepId = ids.get(copy.settings.multiStep.initialStepId);
  if (!validateSchema(copy).valid) throw new Error("Template could not be instantiated.");
  return copy;
};

export const createBuiltinTemplates = (): FormTemplate[] => {
  const registry = createDefaultRegistry();
  const field = (type: string, fieldName: string, label: string) =>
    createNodeFromRegistry(registry, type, { fieldName, props: { label } });
  const create = (id: string, name: string, description: string, fields: Array<[string, string]>, multiStep = false): FormTemplate => {
    let schema = createSchema({ name });
    for (const [type, fieldName] of fields) schema = addNode(schema,
      createNodeFromRegistry(registry, type, { fieldName, props: { label: fieldName.replace(/_/g, " ") } }));
    if (multiStep) {
      const personal = createNodeFromRegistry(registry, "step", { props: { title: "Personal details" } });
      const details = createNodeFromRegistry(registry, "step", { props: { title: "Additional details" } });
      const review = createNodeFromRegistry(registry, "step", { props: { title: "Review", kind: "review" } });
      const split = Math.max(1, Math.ceil(schema.nodes.length / 2));
      schema = { ...schema, settings: { ...schema.settings, mode: "multiStep" },
        nodes: [{ ...personal, children: schema.nodes.slice(0, split) },
          { ...details, children: schema.nodes.slice(split) }, { ...review, children: [] }] };
    }
    return { id, name, description, category: multiStep ? "Wizard" : "Form", schema };
  };
  const invoice = createSchema({ name: "Invoice Form" });
  const items = createNodeFromRegistry(registry, "repeater", { fieldName: "items",
    props: { label: "Invoice items", minItems: 1, initialItems: 1 } });
  const subtotal = field("calculated", "subtotal", "Subtotal");
  const total = field("calculated", "total_amount", "Total amount");
  const finalAmount = field("calculated", "final_amount", "Final amount");
  if (subtotal.category === "field") subtotal.calculation = { expression: { type: "operation", operator: "multiply", operands: [
    { type: "field", field: { scope: "record", fieldName: "quantity" } },
    { type: "field", field: { scope: "record", fieldName: "unit_price" } },
  ] } };
  if (total.category === "field") total.calculation = { expression: { type: "aggregate", name: "sum",
    collection: "items", fieldName: "subtotal" } };
  if (finalAmount.category === "field") finalAmount.calculation = { expression: { type: "operation", operator: "subtract", operands: [
    { type: "field", field: { scope: "root", fieldName: "total_amount" } },
    { type: "field", field: { scope: "root", fieldName: "discount" } },
  ] } };
  items.children = [field("text", "description", "Description"), field("number", "quantity", "Quantity"),
    field("number", "unit_price", "Unit price"), subtotal];
  invoice.nodes = [field("text", "customer_name", "Customer name"), items, total,
    field("number", "discount", "Discount"), finalAmount,
    createNodeFromRegistry(registry, "button", { props: { label: "Submit invoice", buttonType: "submit" } })];
  const invoiceTemplate: FormTemplate = { id: "invoice", name: invoice.name,
    description: "Repeatable line items with live subtotals and totals.", category: "Advanced", schema: invoice };
  const wizard = (id: string, name: string, titles: string[]): FormTemplate => {
    const schema = createSchema({ name, settings: { mode: "multiStep" } });
    schema.nodes = titles.map((title, index) => createNodeFromRegistry(registry, "step", {
      props: { title, kind: index === titles.length - 1 ? "review" : "standard" },
    }));
    return { id, name, category: "Wizard", description: `${titles.length}-step form with a review page.`, schema };
  };
  const admission = wizard("student-admission", "Student Admission Wizard",
    ["Personal information", "Academic information", "Qualifications", "Course selection", "Documents", "Review"]);
  const studyLevel = field("select", "study_level", "Study level");
  studyLevel.props.options = [{ id: "school", label: "School", value: "school" },
    { id: "college", label: "College", value: "college" }];
  admission.schema.nodes[0].children = [field("text", "student_name", "Student name"),
    field("email", "email", "Email"), studyLevel];
  admission.schema.nodes[1].children = [field("text", "school", "School"), field("number", "graduation_year", "Graduation year")];
  admission.schema.nodes[1].conditions = [{ id: generateId("condition"), effect: "show", when: { logic: "and",
    conditions: [{ field: "study_level", operator: "equals", value: "college" }] } }];
  const qualifications = createNodeFromRegistry(registry, "repeater", { fieldName: "qualifications",
    props: { label: "Educational qualifications", minItems: 1, initialItems: 1 } });
  qualifications.children = [field("text", "degree", "Degree"), field("text", "institution", "Institution")];
  admission.schema.nodes[2].children = [qualifications];
  const admissionCourse = field("select", "course", "Course");
  if (admissionCourse.category === "field") admissionCourse.dataSource = { type: "registered", name: "demoCourses",
    params: { institute: { type: "field", field: { scope: "root", fieldName: "institute" } } } };
  const admissionInstitute = field("select", "institute", "Institute");
  if (admissionInstitute.category === "field") admissionInstitute.dataSource = { type: "registered", name: "demoInstitutes" };
  admission.schema.nodes[3].children = [admissionInstitute, admissionCourse];
  admission.schema.nodes[4].children = [field("file", "documents", "Supporting documents")];
  const institute = wizard("institute-onboarding", "Institute Onboarding",
    ["Institute details", "Contact information", "Courses and facilities", "Documents", "Review"]);
  const instituteType = field("select", "institute_type", "Institute type");
  instituteType.props.options = [{ id: "school", label: "School", value: "school" },
    { id: "college", label: "College", value: "college" }];
  const accreditation = field("text", "accreditation", "Accreditation number");
  accreditation.conditions = [{ id: generateId("condition"), effect: "show", when: { logic: "and",
    conditions: [{ field: "institute_type", operator: "equals", value: "college" }] } }];
  institute.schema.nodes[0].children = [field("text", "institute_name", "Institute name"), instituteType, accreditation];
  institute.schema.nodes[1].children = [field("text", "contact_name", "Contact name"),
    field("email", "contact_email", "Contact email")];
  const courses = createNodeFromRegistry(registry, "repeater", { fieldName: "courses",
    props: { label: "Courses", initialItems: 1, minItems: 1 } });
  courses.children = [field("text", "course_name", "Course name"), field("number", "capacity", "Capacity")];
  const facilities = field("select", "facilities", "Facilities");
  if (facilities.category === "field") facilities.dataSource = { type: "registered", name: "demoFacilities",
    params: { type: { type: "field", field: { scope: "root", fieldName: "institute_type" } } } };
  institute.schema.nodes[2].children = [courses, facilities];
  institute.schema.nodes[3].children = [field("file", "registration_document", "Registration document")];
  const enrollment = createSchema({ name: "Course Enrollment" });
  const instituteSelect = field("select", "institute", "Institute");
  const courseSelect = field("select", "course", "Course");
  if (instituteSelect.category === "field") instituteSelect.dataSource = { type: "registered", name: "demoInstitutes" };
  if (courseSelect.category === "field") courseSelect.dataSource = { type: "registered", name: "demoCourses",
    params: { institute: { type: "field", field: { scope: "root", fieldName: "institute" } } } };
  const payable = field("calculated", "payable_amount", "Payable amount");
  if (payable.category === "field") payable.calculation = { expression: { type: "operation", operator: "subtract", operands: [
    { type: "field", field: { scope: "root", fieldName: "course_fee" } },
    { type: "field", field: { scope: "root", fieldName: "discount" } },
  ] } };
  enrollment.nodes = [instituteSelect, courseSelect, field("number", "course_fee", "Course fee"),
    field("number", "discount", "Discount"), payable, field("checkbox", "terms", "Accept terms"),
    createNodeFromRegistry(registry, "button", { props: { label: "Enroll", buttonType: "submit" } })];
  const advanced = createSchema({ name: "Advanced Layout Form" });
  const tabs = createNodeFromRegistry(registry, "tabs");
  const personalTab = createNodeFromRegistry(registry, "tabPanel", { props: { label: "Personal" } });
  const detailsTab = createNodeFromRegistry(registry, "tabPanel", { props: { label: "Details" } });
  personalTab.children = [field("text", "name", "Name"), field("email", "email", "Email"),
    field("checkbox", "show_notes", "Show notes")];
  const accordion = createNodeFromRegistry(registry, "accordion");
  const item = createNodeFromRegistry(registry, "accordionItem", { props: { label: "More details" } });
  const notes = field("textarea", "notes", "Notes");
  notes.conditions = [{ id: generateId("condition"), effect: "show", when: { logic: "and",
    conditions: [{ field: "show_notes", operator: "equals", value: true }] } }];
  item.children = [notes];
  accordion.children = [item];
  detailsTab.children = [accordion];
  tabs.children = [personalTab, detailsTab];
  advanced.nodes = [tabs, createNodeFromRegistry(registry, "button", { props: { label: "Submit", buttonType: "submit" } })];
  return [
    create("blank", "Blank Form", "Start with an empty form.", []),
    create("contact", "Contact Form", "Collect contact details.", [["text", "full_name"], ["email", "email"], ["textarea", "message"]]),
    create("student-registration", "Student Registration", "Register a student.", [["text", "student_name"], ["email", "email"], ["date", "date_of_birth"]]),
    admission,
    institute,
    create("mentor-onboarding", "Mentor Onboarding", "Register a mentor.", [["text", "mentor_name"], ["email", "email"], ["textarea", "expertise"]]),
    create("job-application", "Job Application", "Collect candidate details.", [["text", "candidate_name"], ["email", "email"], ["file", "resume"]]),
    create("customer-feedback", "Customer Feedback", "Ask for feedback.", [["text", "customer_name"], ["rating", "rating"], ["textarea", "feedback"]]),
    { id: "course-enrollment", name: enrollment.name, category: "Advanced",
      description: "Dependent courses and a calculated payable amount.", schema: enrollment },
    invoiceTemplate,
    { id: "advanced-layout", name: advanced.name, category: "Advanced",
      description: "Tabs and accordions with nested fields.", schema: advanced },
  ];
};
