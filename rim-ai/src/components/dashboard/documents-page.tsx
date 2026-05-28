"use client";

import { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useDocuments } from '@/lib/hooks/useDocuments';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Filter, RefreshCw, Trash2, ExternalLink, FileText } from 'lucide-react';
import { formatDate, getStatusBadge, getIntegrationColor } from '@/lib/utils';
import type { Document } from '@/lib/types';
import { DocumentPreviewDrawer } from './document-preview';

export function DocumentsPage() {
  const { org } = useAuth();
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const limit = 20;

  const { documents, count, isLoading, deleteDocument, reindexDocument } = useDocuments(org?.id || '', {
    search, source: sourceFilter || undefined, status: statusFilter || undefined, page, limit,
  });

  const sources = ['google-drive', 'notion', 'slack', 'github', 'dropbox', 'onedrive'];
  const statuses = ['not-indexed', 'indexing', 'indexed', 'error', 'reindexing'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Documents</h1>
          <p className="text-muted-foreground mt-1">Manage and search all indexed documents</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => { setSearch(''); setSourceFilter(''); setStatusFilter(''); setPage(1); }}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset Filters
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-10"
              />
            </div>
            <select
              value={sourceFilter}
              onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-rim-500"
            >
              <option value="">All Sources</option>
              {sources.map((s) => (
                <option key={s} value={s}>{s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="px-3 py-2 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-rim-500"
            >
              <option value="">All Statuses</option>
              {statuses.map((s) => (
                <option key={s} value={s}>{s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Documents Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <h2 className="text-lg font-semibold">All Documents</h2>
            <p className="text-sm text-muted-foreground">{count || 0} documents found</p>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : documents?.length === 0 ? (
            <div className="py-12 text-center">
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-medium mb-1">No documents found</h3>
              <p className="text-sm text-muted-foreground">Try adjusting your filters or connect more integrations.</p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {documents?.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-4 rounded-xl border hover:bg-muted/50 transition-colors group">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center ${getIntegrationColor(doc.source)}`}>
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{doc.documentName}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{doc.source}</span>
                          <span>•</span>
                          <span>{formatDate(doc.lastModified, 'relative')}</span>
                          {doc.author && <><span>•</span><span>{doc.author}</span></>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={doc.indexedStatus === 'indexed' ? 'success' : doc.indexedStatus === 'error' ? 'destructive' : doc.indexedStatus === 'indexing' ? 'info' : 'secondary'}>
                        {doc.indexedStatus}
                      </Badge>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => setSelectedDoc(doc)}>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => reindexDocument.mutate(doc.id)}>
                          <RefreshCw className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8 text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => deleteDocument.mutate(doc.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {count && count > limit && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {Math.ceil(count / limit)}
                  </span>
                  <Button variant="outline" size="sm" disabled={page >= Math.ceil(count / limit)} onClick={() => setPage(p => p + 1)}>
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {selectedDoc && <DocumentPreviewDrawer document={selectedDoc} open={!!selectedDoc} onOpenChange={() => setSelectedDoc(null)} />}
    </div>
  );
}
