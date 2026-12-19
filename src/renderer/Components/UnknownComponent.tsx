import type {
  AnyFormNode,
} from "../../types";

interface UnknownComponentProps {
  node: AnyFormNode;
}

export const UnknownComponent = ({
  node,
}: UnknownComponentProps) => {
  return (
    <div
      role="alert"
      style={{
        padding: 12,
        border: "1px dashed #fca5a5",
        backgroundColor: "#fef2f2",
        borderRadius: 6,
        color: "#b91c1c",
        fontSize: 13,
      }}
    >
      Unknown component: {node.type}
    </div>
  );
};