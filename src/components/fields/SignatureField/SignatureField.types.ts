export interface SignaturePoint { x: number; y: number; }
export interface SignatureStroke { points: SignaturePoint[]; }
export interface SignatureValue { version: 1; strokes: SignatureStroke[]; typedName?: string; }
