// src/app/core/models/digest.model.ts

export type DigestStatus = 'pending' | 'generating' | 'sent' | 'failed' | 'partial';

export interface DigestRecipient {
  email: string;
  name?: string;
  deliveredAt?: string;
  status: 'pending' | 'sent' | 'bounced';
}

export interface DigestSection {
  title: string;
  category: string;
  findingIds: string[];
  narrative: string;
}

export interface Digest {
  id: string;
  runId: string;
  date: string;
  status: DigestStatus;
  executiveSummary: string;
  topItems: string[];       // finding IDs, top 7
  sections: DigestSection[];
  pdfPath?: string;
  pdfUrl?: string;
  recipients: DigestRecipient[];
  totalFindings: number;
  generatedAt?: string;
  sentAt?: string;
  subject: string;
}
