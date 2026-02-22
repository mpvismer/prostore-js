export interface FileNode {
  path: string;
  type: 'file' | 'directory';
  size: number;
  mtime: number;
  oid: string;
  content: () => Promise<Uint8Array | string>;
}
