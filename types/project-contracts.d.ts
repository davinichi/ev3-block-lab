export interface SerializedBlock { type: string; id?: string; inputs?: Record<string, {block?: SerializedBlock; shadow?: SerializedBlock}>; next?: {block?: SerializedBlock}; [key: string]: unknown; }
export interface WorkspaceState { blocks: {languageVersion?: number; blocks: SerializedBlock[]}; [key: string]: unknown; }
export interface Project { format: "ev3-block-lab"; version: 1; name: string; workspace: WorkspaceState; language?: string; appVersion?: string; programName?: string; ev3ProjectName?: string; projectName?: string; pairMode?: string; importedFrom?: unknown; mergedFrom?: unknown; [key: string]: unknown; }
export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export interface HistoryEntry { id: string; at: number; reason: string; kind: 'replacement' | 'checkpoint'; project: Project; }
export interface HistoryState { version: 1; entries: HistoryEntry[]; previous: HistoryEntry | null; baseline: string | null; }
export interface Permission { currentSignature: string; targetSignature: string; }
export type ReplacementTarget = Partial<Project> & {operation?: string};
export interface ReplacementOptions {target?: ReplacementTarget; retry?: (token: Permission) => unknown; permission?: Permission; }
export interface PendingReplacement {current: Project; currentSignature: string; targetSignature: string; retry: (token: Permission) => unknown; downloaded: boolean; }
export interface HistoryOptions {storage: StorageLike; now?: () => number; }
export interface HistoryUIOptions {document: Document; storage: StorageLike; getProject: () => Project; applyProject: (project: Project) => unknown; download: (text: string, name: string) => unknown; notify: (message: string, error?: boolean, where?: string) => unknown; }
export interface HistoryElements {replacementSaved: HTMLInputElement; replacementContinue: HTMLButtonElement; replacementSaveStatus: HTMLElement; replacementCancel: HTMLButtonElement; replacementSave: HTMLButtonElement; historyDeleteTarget: HTMLElement; historyDeleteCancel: HTMLButtonElement; historyDeleteConfirm: HTMLButtonElement;}
export interface ConnectionState {connected: boolean; busy?: boolean; connecting?: boolean; displayName?: string; }
declare global {var SBLStartup: {complete: boolean; failed?: boolean} | undefined; var EBLStartup: {complete: boolean; failed?: boolean} | undefined; var NBLStartup: {complete: boolean; failed?: boolean} | undefined; }
