// Qdrant Service - Permission-Aware Vector Search
import type { QdrantMetadata } from '@/lib/types';

const QDRANT_URL = process.env.QDRANT_URL!;
const QDRANT_API_KEY = process.env.QDRANT_API_KEY!;

interface QdrantSearchParams {
  query: string;
  organizationId: string;
  teamId: string | null;
  userId: string;
  permissions: string[];
  topK?: number;
  filters?: Record<string, any>;
}

interface QdrantSearchResult {
  id: string;
  score: number;
  payload: QdrantMetadata;
}

async function qdrantFetch(path: string, options: RequestInit = {}) {
  return fetch(`${QDRANT_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'api-key': QDRANT_API_KEY,
      ...options.headers,
    },
  });
}

export async function searchVectors({
  query,
  organizationId,
  teamId,
  userId,
  permissions,
  topK = 20,
  filters = {},
}: QdrantSearchParams): Promise<QdrantSearchResult[]> {
  try {
    // Build permission-aware filter
    const mustConditions: any[] = [
      { key: 'organizationId', match: { value: organizationId } },
    ];

    if (teamId) {
      mustConditions.push({
        should: [
          { key: 'teamId', match: { value: teamId } },
          { key: 'userId', match: { value: userId } },
        ],
      });
    }

    // Add additional filters
    Object.entries(filters).forEach(([key, value]) => {
      mustConditions.push({ key, match: { value } });
    });

    const searchPayload = {
      vector: query,
      filter: { must: mustConditions },
      limit: topK,
      with_payload: true,
      with_vector: false,
    };

    const response = await qdrantFetch('/collections/onyx_knowledge_base/points/search', {
      method: 'POST',
      body: JSON.stringify(searchPayload),
    });

    if (!response.ok) {
      throw new Error(`Qdrant search failed: ${response.statusText}`);
    }

    const data = await response.json();
    return data.result || [];
  } catch (error) {
    console.error('Qdrant search error:', error);
    return [];
  }
}

export async function upsertVectors(
  points: Array<{
    id: string;
    vector: number[];
    payload: QdrantMetadata;
  }>
): Promise<boolean> {
  try {
    const response = await qdrantFetch('/collections/onyx_knowledge_base/points', {
      method: 'PUT',
      body: JSON.stringify({ points }),
    });

    if (!response.ok) {
      throw new Error(`Qdrant upsert failed: ${response.statusText}`);
    }

    return true;
  } catch (error) {
    console.error('Qdrant upsert error:', error);
    return false;
  }
}

export async function deleteVectors(documentIds: string[]): Promise<boolean> {
  try {
    const response = await qdrantFetch('/collections/onyx_knowledge_base/points/delete', {
      method: 'POST',
      body: JSON.stringify({
        points: documentIds,
      }),
    });

    if (!response.ok) {
      throw new Error(`Qdrant delete failed: ${response.statusText}`);
    }

    return true;
  } catch (error) {
    console.error('Qdrant delete error:', error);
    return false;
  }
}

export async function getCollectionInfo() {
  try {
    const response = await qdrantFetch('/collections/onyx_knowledge_base');
    if (!response.ok) {
      throw new Error(`Failed to get collection info: ${response.statusText}`);
    }
    const data = await response.json();
    return data.result;
  } catch (error) {
    console.error('Qdrant collection info error:', error);
    return null;
  }
}
