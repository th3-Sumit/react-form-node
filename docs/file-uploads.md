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
