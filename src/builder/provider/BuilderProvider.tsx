"use client";

import {
  useReducer,
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
} from "react";

import type { ReactNode } from "react";

import type {
  FormBuilderProps,
  BuilderMode,
} from "../builder.types";

import type {
  FormSchema,
  NodeId,
  DeviceType,
  ResponsiveOverride,
  ResponsiveFormOverride,
} from "../../types";
import type { ResponsiveNodeTarget, ResponsiveFormTarget } from "../../core/responsive";
import type { ResponsiveEditScope } from "../builder.types";

import type {
  NodeDestination,
  NodeUpdate,
} from "../../core/engine";

import {
  updateFormSchema,
  parseFormSchemaJson,
  type FormSchemaUpdate,
} from "../../core/schema";

import {
  addNode,
  removeNode,
  updateNode,
  moveNode,
  duplicateNode,
  findNode,
  findNodeLocation,
} from "../../core/engine";
import { validateDrop } from "../drag-drop/validateDrop";
import { convertFormMode } from "../../core/steps";
import { isComponentAvailable } from "../config";
import { assignReadableKeys, uniqueFieldKey } from "../utils/fieldKeys";

import {
  createDefaultRegistry,
  createNodeFromRegistry,
} from "../../core/registry";

import { BuilderContext } from "./BuilderContext";
import type { PropertyFocus } from "./BuilderContext";
import { getDeletedFieldReferences, type DeletedFieldReference } from "../../core/engine/fieldReferences";

import { builderReducer } from "../store/builderReducer";

import {
  createInitialBuilderState,
} from "../store/initialState";

interface BuilderProviderProps extends FormBuilderProps {
  children: ReactNode;
}

export const BuilderProvider = ({
  initialSchema,
  registry: customRegistry,
  propertyControls: customPropertyControls,
  extensions,
  config,
  slots,
  customValidators = [],
  validators,
  actionRegistry,
  actionCatalog = [],
  previewActions,
  googleMapsApiKey,
  dataSourceCatalog = [],
  previewDataSources,
  historyLimit = 50,
  onChange,
  onSave,
  onError,
  children,
}: BuilderProviderProps) => {
  // Builder state
  const [state, dispatch] = useReducer(
    builderReducer,
    initialSchema,
    createInitialBuilderState,
  );

  // Component registry
  const [defaultRegistry] = useState(
    createDefaultRegistry,
  );

  if (extensions && customRegistry) throw new Error("Pass either extensions or registry to FormBuilder, not both.");
  if (extensions && customPropertyControls) throw new Error("Pass either extensions or propertyControls to FormBuilder, not both.");
  if (extensions && actionRegistry) throw new Error("Pass either extensions or actionRegistry to FormBuilder, not both.");
  if (extensions && (dataSourceCatalog.length || previewDataSources))
    throw new Error("Pass data sources through extensions or direct builder props, not both.");
  const registry = customRegistry ?? extensions?.components ?? defaultRegistry;
  const propertyControls = customPropertyControls ?? extensions?.propertyControls;
  const resolvedActionRegistry = actionRegistry ?? extensions?.actions;
  const resolvedDataSourceCatalog = [...(extensions?.dataSourceCatalog ?? []), ...dataSourceCatalog];
  const resolvedPreviewDataSources = { ...extensions?.dataSources, ...previewDataSources };

  // Saving state
  const [isSaving, setIsSaving] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [blockedDeletion, setBlockedDeletion] = useState<{ nodeId: NodeId; references: DeletedFieldReference[] } | null>(null);
  const [propertyFocus, setPropertyFocus] = useState<PropertyFocus | null>(null);

  const savingRef = useRef(false);

  const previousSchemaRef = useRef(state.schema);

  // Selected component
  const selectedNode = useMemo(() => {
    if (!state.selectedNodeId) {
      return null;
    }

    return findNode(
      state.schema,
      state.selectedNodeId,
    );
  }, [state.schema, state.selectedNodeId]);

  // Notify consumer when schema changes
  useEffect(() => {
    if (previousSchemaRef.current === state.schema) {
      return;
    }

    previousSchemaRef.current = state.schema;

    onChange?.(state.schema);
  }, [state.schema, onChange]);

  // Error handling
  const reportError = useCallback(
    (error: unknown) => {
      setBlockedDeletion(null);
      setLastError(error instanceof Error ? error.message : String(error));
      if (onError) {
        onError(error);
      } else {
        console.error("[react-form-node]", error);
      }
    },
    [onError],
  );

  // Commit schema changes to history
  const commitSchema = useCallback(
    (schema: FormSchema) => {
      if (config?.readOnly) { reportError(new Error("Builder is read only.")); return; }
      setLastError(null);
      setBlockedDeletion(null);
      dispatch({
        type: "SET_SCHEMA",
        payload: {
          schema,
          historyLimit,
        },
      });
    },
    [historyLimit, config?.readOnly, reportError],
  );

  // Update global form settings
  const updateForm = useCallback(
    (updates: FormSchemaUpdate) => {
      try {
        const baseSchema = updates.settings?.mode && updates.settings.mode !== state.schema.settings.mode
          ? convertFormMode(state.schema, updates.settings.mode) : state.schema;
        const nextSchema = updateFormSchema(
          baseSchema,
          updates,
        );
        commitSchema(nextSchema);
      } catch (error) {
        reportError(error);
      }
    },
    [state.schema, commitSchema, reportError],
  );

  // Add component
  const addComponent = (
    type: string,
    destination: NodeDestination = {},
  ) => {
    try {
      if (!isComponentAvailable(type, config)) throw new Error(`Component "${type}" is unavailable for new insertion.`);
      const selectedPath = state.selectedNodeId ? findNodeLocation(state.schema, state.selectedNodeId)?.path : undefined;
      const selectedStepId = state.schema.nodes.find((node) => node.type === "step" &&
        selectedPath?.includes(node.id))?.id ?? state.activeStepId ?? state.schema.nodes.find((node) => node.type === "step")?.id;
      const placement = type === "step" && state.schema.settings.mode === "multiStep"
        ? { parentId: null, index: state.schema.nodes.length }
        : state.schema.settings.mode === "multiStep" && destination.parentId === undefined && selectedStepId
          ? { ...destination, parentId: selectedStepId } : destination;
      const parentId = placement.parentId ?? null;
      const parent = parentId ? findNode(state.schema, parentId) : null;
      const index = placement.index ?? (parent?.children?.length ?? state.schema.nodes.length);
      const validation = validateDrop(state.schema, registry,
        { kind: "palette", componentType: type }, { kind: "insertion", parentId, index });
      if (!validation.allowed) throw new Error(validation.reason ?? "Cannot add component.");
      const definition = registry.get(type);
      const label = String(definition?.defaultProps.label ?? definition?.label ?? type);
      const created = createNodeFromRegistry(registry, type,
        definition?.category === "field" ? { fieldName: uniqueFieldKey(state.schema, label) } : {});
      const node = created.category === "field" ? created : assignReadableKeys(state.schema, created);

      const schema = addNode(
        state.schema,
        node,
        placement,
        registry,
      );

      commitSchema(schema);

      dispatch({
        type: "SELECT_NODE",
        payload: node.id,
      });
    } catch (error) {
      reportError(error);
    }
  };

  // Update component
  const updateComponent = (
    nodeId: NodeId,
    updates: NodeUpdate,
  ) => {
    try {
      const location = findNodeLocation(state.schema, nodeId);
      if (location?.path.slice(0, -1).some((id) => findNode(state.schema, id)?.locked) ||
        location?.node.locked && !(Object.keys(updates).length === 1 && updates.locked === false))
        throw new Error("Component is locked.");
      const schema = updateNode(
        state.schema,
        nodeId,
        updates,
      );

      commitSchema(schema);
    } catch (error) {
      reportError(error);
    }
  };

  // Remove component
  const removeComponent = (nodeId: NodeId) => {
    let attemptedRemoval = false;
    try {
      if (state.schema.settings.mode === "multiStep" &&
        state.schema.nodes.some((node) => node.id === nodeId && node.type === "step") &&
        state.schema.nodes.filter((node) => node.type === "step").length <= 1)
        throw new Error("A multi-step form needs at least one step.");
      attemptedRemoval = true;
      const schema = removeNode(
        state.schema,
        nodeId,
      );
      const next = schema.settings.multiStep?.initialStepId === nodeId
        ? { ...schema, settings: { ...schema.settings, multiStep: { ...schema.settings.multiStep, initialStepId: undefined } } }
        : schema;
      commitSchema(next);
    } catch (error) {
      reportError(error);
      if (attemptedRemoval) {
        const references = getDeletedFieldReferences(state.schema, nodeId);
        if (references.length) setBlockedDeletion({ nodeId, references });
      }
    }
  };

  // Move component
  const moveComponent = (
    nodeId: NodeId,
    destination: NodeDestination,
  ) => {
    try {
      const parentId = destination.parentId ?? null;
      const parent = parentId ? findNode(state.schema, parentId) : null;
      const index = destination.index ?? (parent?.children?.length ?? state.schema.nodes.length);
      const validation = validateDrop(state.schema, registry,
        { kind: "node", nodeId }, { kind: "insertion", parentId, index });
      if (!validation.allowed) throw new Error(validation.reason ?? "Cannot move component.");
      const schema = moveNode(
        state.schema,
        nodeId,
        destination,
        registry,
      );

      commitSchema(schema);
    } catch (error) {
      reportError(error);
    }
  };

  // Duplicate component
  const duplicateComponent = (nodeId: NodeId) => {
    try {
      const location = findNodeLocation(state.schema, nodeId);
      if (!location || location.path.some((id) => findNode(state.schema, id)?.locked)) throw new Error("Component is locked or missing.");
      const parent = location.parentId ? findNode(state.schema, location.parentId) : null;
      const maxChildren = parent ? registry.get(parent.type)?.nesting?.maxChildren : undefined;
      if (maxChildren !== undefined && (parent?.children?.length ?? 0) >= maxChildren)
        throw new Error("Maximum number of children reached.");
      const result = duplicateNode(
        state.schema,
        nodeId,
        undefined,
        registry,
      );

      commitSchema(result.schema);

      dispatch({
        type: "SELECT_NODE",
        payload: result.node.id,
      });
    } catch (error) {
      reportError(error);
    }
  };

  // Select component
  const selectNode = (nodeId: NodeId | null) => {
    setPropertyFocus(null);
    dispatch({
      type: "SELECT_NODE",
      payload: nodeId,
    });
  };

  const navigateToReference = (reference: DeletedFieldReference) => {
    dispatch({ type: "SELECT_NODE", payload: reference.nodeId });
    setPropertyFocus((previous) => ({
      nodeId: reference.nodeId, section: reference.section, event: reference.event,
      serial: (previous?.serial ?? 0) + 1,
    }));
  };

  // Change preview device
  const setDevice = (device: DeviceType) => {
    dispatch({
      type: "SET_DEVICE",
      payload: device,
    });
  };

  const setAutomaticDevice = useCallback((device: DeviceType) => {
    dispatch({ type: "SET_DEVICE_AUTOMATIC", payload: device });
  }, []);

  const setResponsiveScope = (scope: ResponsiveEditScope) =>
    dispatch({ type: "SET_RESPONSIVE_SCOPE", payload: scope });
  const updateResponsiveNode = (nodeId: NodeId, device: DeviceType, patch: ResponsiveOverride) => {
    if (config?.readOnly) return;
    try { dispatch({ type: "UPDATE_RESPONSIVE_NODE", payload: { nodeId, device, patch, historyLimit } }); }
    catch (error) { reportError(error); }
  };
  const removeResponsiveNode = (nodeId: NodeId, device: DeviceType, target: ResponsiveNodeTarget) =>
    !config?.readOnly && dispatch({ type: "REMOVE_RESPONSIVE_NODE", payload: { nodeId, device, target, historyLimit } });
  const updateResponsiveForm = (device: DeviceType, patch: ResponsiveFormOverride) =>
    !config?.readOnly && dispatch({ type: "UPDATE_RESPONSIVE_FORM", payload: { device, patch, historyLimit } });
  const removeResponsiveForm = (device: DeviceType, target: ResponsiveFormTarget) =>
    !config?.readOnly && dispatch({ type: "REMOVE_RESPONSIVE_FORM", payload: { device, target, historyLimit } });
  const updateBreakpoints = (breakpoints: Partial<{ tablet: number; desktop: number }>) => {
    if (config?.readOnly) return;
    try { dispatch({ type: "UPDATE_BREAKPOINTS", payload: { breakpoints, historyLimit } }); }
    catch (error) { reportError(error); }
  };

  // Change builder mode
  const setMode = (mode: BuilderMode) => {
    dispatch({
      type: "SET_MODE",
      payload: mode,
    });
  };

  // Undo
  const undo = () => {
    if (config?.readOnly) return;
    dispatch({
      type: "UNDO",
    });
  };

  // Redo
  const redo = () => {
    if (config?.readOnly) return;
    dispatch({
      type: "REDO",
    });
  };

  // Reset builder
  const reset = (schema?: FormSchema) => {
    if (config?.readOnly) return;
    dispatch({
      type: "RESET",
      payload: schema,
    });
  };

  // Save form
  const save = async () => {
    if (savingRef.current || !onSave) {
      return;
    }

    savingRef.current = true;

    setIsSaving(true);

    try {
      await onSave(
        structuredClone(state.schema),
      );
    } catch (error) {
      reportError(error);
    } finally {
      savingRef.current = false;

      setIsSaving(false);
    }
  };

  const importSchema = (json: string): string | null => {
    if (config?.readOnly) return "Builder is read only.";
    try {
      const schema = parseFormSchemaJson(json);
      commitSchema(schema);
      dispatch({ type: "SELECT_NODE", payload: null });
      dispatch({ type: "SET_MODE", payload: "design" });
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : "Unable to import form.";
    }
  };

  return (
    <BuilderContext.Provider
      value={{
        state,
        registry,
        config,
        slots,
        propertyControls,
        conditionOperators: extensions?.conditionOperators,
        calculationFunctions: extensions?.calculationFunctions,
        customValidators,
        validators,
        validationRegistry: extensions?.validators,
        extensions,
        actionRegistry: resolvedActionRegistry,
        actionCatalog,
        previewActions,
        googleMapsApiKey,
        dataSourceCatalog: resolvedDataSourceCatalog,
        previewDataSources: resolvedPreviewDataSources,
        selectedNode,

        canUndo: state.history.past.length > 0,
        canRedo: state.history.future.length > 0,

        isSaving,
        lastError,
        blockedDeletion,
        propertyFocus,
        navigateToReference,

        // Form operations
        updateForm,
        setResponsiveScope,
        updateResponsiveNode,
        removeResponsiveNode,
        updateResponsiveForm,
        removeResponsiveForm,
        updateBreakpoints,

        // Component operations
        addComponent,
        updateComponent,
        removeComponent,
        moveComponent,
        duplicateComponent,

        // Builder operations
        selectNode,
        setDevice,
        setAutomaticDevice,
        setMode,

        // History operations
        undo,
        redo,
        reset,

        // Save operation
        save,
        importSchema,
      }}
    >
      {children}
    </BuilderContext.Provider>
  );
};
