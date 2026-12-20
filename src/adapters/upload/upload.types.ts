export interface UploadedFileReference {
  id?: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

export interface FileUploadContext {
  nodeId: string;
  fieldName: string;
  files: readonly File[];
  signal: AbortSignal;
}

export type FileUploadHandler = (context: FileUploadContext) => Promise<UploadedFileReference[]>;
