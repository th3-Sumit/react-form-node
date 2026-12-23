import { createRegistry } from "./createRegistry";
import { numberFieldDefinition } from "../../components/fields/NumberField";
import { passwordFieldDefinition } from "../../components/fields/PasswordField";
import { textareaFieldDefinition } from "../../components/fields/TextareaField";
import { phoneFieldDefinition } from "../../components/fields/PhoneField";
import { urlFieldDefinition } from "../../components/fields/UrlField";
import { searchFieldDefinition } from "../../components/fields/SearchField";
import { dateFieldDefinition } from "../../components/fields/DateField";
import { timeFieldDefinition } from "../../components/fields/TimeField";
import { datetimeFieldDefinition } from "../../components/fields/DateTimeField";
import { rangeFieldDefinition } from "../../components/fields/RangeField";
import { colorFieldDefinition } from "../../components/fields/ColorField";
import { hiddenFieldDefinition } from "../../components/fields/HiddenField";
import { otpFieldDefinition } from "../../components/fields/OTPField";
import { selectFieldDefinition } from "../../components/fields/SelectField";
import { multiSelectFieldDefinition } from "../../components/fields/MultiSelectField";
import { tagsFieldDefinition } from "../../components/fields/TagsField";
import { checkboxFieldDefinition } from "../../components/fields/CheckboxField";
import { checkboxGroupFieldDefinition } from "../../components/fields/CheckboxGroupField";
import { radioFieldDefinition } from "../../components/fields/RadioField";
import { switchFieldDefinition } from "../../components/fields/SwitchField";
import { containerDefinition } from "../../components/layouts/Container";
import { addressDefinition } from "../../components/layouts/Address";
import { stepDefinition } from "../../components/layouts/Step";
import { repeaterDefinition } from "../../components/layouts/Repeater";
import { flexDefinition } from "../../components/layouts/Flex";
import { dividerDefinition } from "../../components/content/Divider";
import { spacerDefinition } from "../../components/content/Spacer";
import { buttonGroupDefinition } from "../../components/layouts/ButtonGroup";
import { imageDefinition } from "../../components/content/Image";
import { iconDefinition } from "../../components/content/Icon";
import { linkDefinition } from "../../components/content/Link";
import { alertDefinition } from "../../components/content/Alert";
import { listDefinition } from "../../components/content/List";
import { dateRangeFieldDefinition } from "../../components/fields/DateRangeField";
import { ratingFieldDefinition } from "../../components/fields/RatingField";
import { fileFieldDefinition } from "../../components/fields/FileField";
import { imageUploadFieldDefinition } from "../../components/fields/ImageUploadField";
import { signatureFieldDefinition } from "../../components/fields/SignatureField";
import { calculatedFieldDefinition } from "../../components/fields/CalculatedField";
import { tabsDefinition, tabPanelDefinition } from "../../components/layouts/Tabs";
import { accordionDefinition, accordionItemDefinition } from "../../components/layouts/Accordion";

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
  paragraphDefinition,
} from "../../components/content/Paragraph";

import {
  buttonDefinition,
} from "../../components/actions/Button";

export const createDefaultRegistry = () => {
  return createRegistry([
    textFieldDefinition,
    emailFieldDefinition,
    numberFieldDefinition,
    passwordFieldDefinition,
    textareaFieldDefinition,
    phoneFieldDefinition,
    urlFieldDefinition,
    searchFieldDefinition,
    dateFieldDefinition,
    timeFieldDefinition,
    datetimeFieldDefinition,
    rangeFieldDefinition,
    colorFieldDefinition,
    hiddenFieldDefinition,
    otpFieldDefinition,
    selectFieldDefinition,
    multiSelectFieldDefinition,
    tagsFieldDefinition,
    checkboxFieldDefinition,
    checkboxGroupFieldDefinition,
    radioFieldDefinition,
    switchFieldDefinition,
    containerDefinition,
    addressDefinition,
    stepDefinition,
    repeaterDefinition,
    flexDefinition,
    dividerDefinition,
    spacerDefinition,
    buttonGroupDefinition,
    imageDefinition,
    iconDefinition,
    linkDefinition,
    alertDefinition,
    listDefinition,
    dateRangeFieldDefinition,
    ratingFieldDefinition,
    fileFieldDefinition,
    imageUploadFieldDefinition,
    signatureFieldDefinition,
    calculatedFieldDefinition,
    tabsDefinition,
    tabPanelDefinition,
    accordionDefinition,
    accordionItemDefinition,
    sectionDefinition,
    gridDefinition,
    headingDefinition,
    paragraphDefinition,
    buttonDefinition,
  ]);
};
