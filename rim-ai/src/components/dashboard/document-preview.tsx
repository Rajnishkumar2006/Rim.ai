"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { formatDate, getIntegrationColor } from '@/lib/utils';
import type { Document } from '@/lib/types';
import { ExternalLink, Clock, FileText, Hash } from 'lucide-react';

interface Props {
  document: Document;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DocumentPreviewDrawer({ document, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className={`w-5 h-5 ${getIntegrationColor(document.source)}`} />
            {document.documentName}
          </DialogTitle>
          <DialogDescription>Document metadata and details</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-muted">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <FileText className="w-4 h-4" />
                <span>Source</span>
              </div>
              <p className="font-medium">{document.source}</p>
            </div>
            <div className="p-4 rounded-xl bg-muted">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <Clock className="w-4 h-4" />
                <span>Last Modified</span>
              </div>
              <p className="font-medium">{formatDate(document.lastModified)}</p>
            </div>
            <div className="p-4 rounded-xl bg-muted">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <Hash className="w-4 h-4" />
                <span>Chunks</span>
              </div>
              <p className="font-medium">{document.chunkCount}</p>
            </div>
            <div className="p-4 rounded-xl bg-muted">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <span>Status</span>
              </div>
              <Badge variant={document.indexedStatus === 'indexed' ? 'success' : 'secondary'}>
                {document.indexedStatus}
              </Badge>
            </div>
          </div>

          {document.author && (
            <div>
              <p className="text-sm font-medium mb-1">Author</p>
              <p className="text-sm text-muted-foreground">{document.author}</p>
            </div>
          )}

          {document.mimeType && (
            <div>
              <p className="text-sm font-medium mb-1">File Type</p>
              <p className="text-sm text-muted-foreground">{document.mimeType}</p>
            </div>
          )}

          {document.documentUrl && (
            <a
              href={document.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-rim-500 hover:text-rim-600"
            >
              <ExternalLink className="w-4 h-4" />
              Open in original source
            </a>
          )}

          <div>
            <p className="text-sm font-medium mb-2">Permissions</p>
            <div className="flex flex-wrap gap-2">
              {document.permissions?.map((p: any, i: number) => (
                <Badge key={i} variant="outline">{JSON.stringify(p)}</Badge>
              )) || <Badge variant="outline">No specific permissions</Badge>}
            </div>
          </div>

          <div className="text-xs text-muted-foreground pt-2 border-t">
            <p>Indexed: {document.indexedAt ? formatDate(document.indexedAt) : 'Not yet indexed'}</p>
            <p>Created: {formatDate(document.createdAt)}</p>
            <p>Document ID: {document.documentId}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
