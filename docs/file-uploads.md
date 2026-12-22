# File uploads

`file` and `imageUpload` require an optional consumer callback. The package does not store files or contact a server.

```tsx
<FormRenderer
  schema={schema}
  onUpload={async ({ files, fieldName, signal }) => {
    const references = await uploadToYourService(files, fieldName, signal);
    return references; // { id?, name, size, type, url? }[]
  }}
  onSubmit={(values) => saveSubmission(values)}
/>
```

The callback receives `nodeId`, `fieldName`, `files`, and an `AbortSignal`. It returns one JSON-safe reference per selected file. `maxFileSize` is measured in bytes. The component shows pending, error, retry, cancel, and remove actions. It will not submit while an upload is pending or failed. Without a handler, attempting an upload shows an error and blocks submission until the error is resolved. Removing a reference only updates form state; deleting the remote file is the consumer's responsibility.

The image control can show a temporary local preview. Its object URL is revoked when the preview changes or the component unmounts and is never stored in form values. Uploaded image previews need a returned `url`. File type and size checks in the browser are usability checks; validate files on your server too.

The playground uses a mock callback that returns opaque IDs. It does not upload files or persist them.

## REST API example

This example expects an application endpoint that accepts multipart form data and returns an array of uploaded file references. The endpoint and its authentication are your responsibility.

```tsx
import type { FileUploadHandler, UploadedFileReference } from "react-form-node";

const onUpload: FileUploadHandler = async ({ files, fieldName, signal }) => {
  const body = new FormData();
  body.append("fieldName", fieldName);
  files.forEach((file) => body.append("files", file));
  const response = await fetch("/api/uploads", { method: "POST", body, signal });
  if (!response.ok) throw new Error("Upload failed");
  return await response.json() as UploadedFileReference[];
};

<FormRenderer schema={schema} onUpload={onUpload} onSubmit={saveResponse} />;
```

## Storage providers

The package has no built-in Cloudinary, S3, Firebase Storage, or Supabase Storage adapter. For Cloudinary, have your server issue the upload authorization your account requires, upload from the handler, and map the result to `UploadedFileReference`. For S3, request a short-lived presigned upload URL from your server, upload with the handler's `signal`, and return an opaque file ID plus metadata. For Firebase Storage or Supabase Storage, call the provider SDK from your handler, then return a reference your backend can verify. Keep service credentials and authorization checks on the server. Retry and cancellation behavior should respect the handler's `AbortSignal`.
