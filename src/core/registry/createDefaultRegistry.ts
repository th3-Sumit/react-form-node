import { createRegistry } from "./createRegistry";

import {
  textFieldDefinition,
} from "../../components/fields/TextField";

import {
  emailFieldDefinition,
} from "../../components/fields/EmailField";

import {
  sectionDefinition,
} from "../../components/layouts/Section";

import {
  gridDefinition,
} from "../../components/layouts/Grid";

import {
  headingDefinition,
} from "../../components/content/Heading";

import {
  buttonDefinition,
} from "../../components/actions/Button";

export const createDefaultRegistry = () => {
  return createRegistry([
    textFieldDefinition,
    emailFieldDefinition,
    sectionDefinition,
    gridDefinition,
    headingDefinition,
    buttonDefinition,
  ]);
};