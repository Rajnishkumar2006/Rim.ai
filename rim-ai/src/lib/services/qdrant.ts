import type { QdrantMetadata } from '@/lib/types';

const QDRANT_URL = process.env.QDRANT_URL!;
const QDRANT_API_KEY = process.env.QDRANT_API_KEY!;

async function qdrantFetch(path: string, options: RequestInit = {}) {
  return fetch(QDRANT_URL + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'api-key': QDRANT_API_KEY, ...options.headers },
  });
}

export async function searchVectors(params: {
  query: string; organizationId: string; teamId: string | null; userId: string;
  permissions: string[]; topK?: number; filters?: Record<string, any>;
}) {
  const { query, organizationId, teamId, userId, topK = 20, filters = {} } = params;
  
  const mustConditions: any[] = [{ key: 'organizationId', match: { value: organizationId } }];
  
  if (teamId) {
    mustConditions.push({
      should: [
        { key: 'teamId', match: { value: teamId } },
        { key: 'userId', match: { value: userId } },
      ],
    });
  }

  Object.entries(filters).forEach(([key, value]) => {
    mustConditions.push({ key, match: { value } });
  });

  const response = await qdrantFetch('/collections/onyx_knowledge_base/points/search', {
    method: 'POST',
    body: JSON.stringify({ vector: query, filter: { must: mustConditions }, limit: topK, with_payload: true, with_vector: false }),
  });

  if (!response.ok) throw new Error('Qdrant search failed: ' + response.statusText);
  const data = await response.json();
  return data.result || [];
}

export async function upsertVectors(points: Array<{ id: string; vector: number[]; payload: QdrantMetadata }>): Promise<boolean> {
  const response = await qdrantFetch('/collections/onyx_knowledge_base/points', {
    method: 'PUT', body: JSON.stringify({ points }),
  });
  if (!response.ok) return false;
  return true;
}

export async function deleteVectors(documentIds: string[]): Promise<boolean> {
  const response = await qdrantFetch('/collections/onyx_knowledge_base/points/delete', {
    method: 'POST', body: JSON.stringify({ points: documentIds }),
  });
  if (!response.ok) return false;
  return true;
}

export async function getCollectionInfo() {
  const response = await qdrantFetch('/collections/onyx_knowledge_base');
  if (!response.ok) return null;
  const data = await response.json();
  return data.result;
}
