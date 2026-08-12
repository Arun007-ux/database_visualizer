import { API_BASE_URL } from "./constants";
import { DatabaseDiscoverResponse, TableProfileResponse, DatabaseGraphResponse, DatabaseSummaryResponse } from "@/types/database";
import { AnalyticsOverview, HealthScoreBreakdown, DataDNASummary, TimeMachineTrends, InsightItem } from "@/types/analytics";
import { AIQuestionResponse, InvestigationResponse } from "@/types/ai";

async function fetcher<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers
      },
      ...options
    });

    if (!response.ok) {
      const errorText = await response.text();
      let message = `API Error (${response.status})`;
      try {
        const errObj = JSON.parse(errorText);
        message = errObj.detail || message;
      } catch {
        message = errorText || message;
      }
      throw new Error(message);
    }

    return await response.json();
  } catch (err: any) {
    console.warn(`Fetch error for ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Database Connection
  connectDatabase: (data: Record<string, any>) =>
    fetcher<{ status: string; message: string; database_name: string; db_type: string }>("/database/connect", {
      method: "POST",
      body: JSON.stringify(data)
    }),

  // Schema Discovery
  discoverDatabase: () => fetcher<DatabaseDiscoverResponse>("/database/discover"),

  // Tables
  getTables: () => fetcher<{ table_count: number; tables: string[] }>("/database/tables"),

  getTableRows: (tableName: string, page = 1, pageSize = 50, search = "") => {
    if (!tableName) {
      return Promise.resolve({
        table: "",
        page: 1,
        page_size: pageSize,
        total_rows: 0,
        total_pages: 1,
        rows: []
      });
    }
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString()
    });
    if (search) params.append("search", search);
    return fetcher<{
      table: string;
      page: number;
      page_size: number;
      total_rows: number;
      total_pages: number;
      rows: Record<string, any>[];
    }>(`/database/table/${encodeURIComponent(tableName)}?${params.toString()}`);
  },

  getTableProfile: (tableName: string) => {
    if (!tableName) {
      return Promise.resolve({
        table_name: "",
        row_count: 0,
        column_count: 0,
        columns: []
      });
    }
    return fetcher<TableProfileResponse>(`/database/table/${encodeURIComponent(tableName)}/profile`);
  },

  getDatabaseGraph: () => fetcher<DatabaseGraphResponse>("/database/graph"),

  getDatabaseSummary: () => fetcher<DatabaseSummaryResponse>("/database/summary"),

  // AI Agent & Chat
  askQuestion: (question: string, conversationId?: string) =>
    fetcher<AIQuestionResponse>("/ai/ask", {
      method: "POST",
      body: JSON.stringify({ question, conversation_id: conversationId })
    }),

  getSuggestions: () => fetcher<{ status: string; suggestions: string[] }>("/ai/suggestions"),

  // Analytics & Health
  getAnalyticsOverview: () => fetcher<AnalyticsOverview>("/analytics/overview"),

  getHealthScore: () => fetcher<HealthScoreBreakdown>("/analytics/health"),

  getDataDNA: () => fetcher<DataDNASummary>("/analytics/dna"),

  getTemporalTrends: (timeRange = "30d") =>
    fetcher<TimeMachineTrends>(`/analytics/trends?time_range=${timeRange}`),

  // Discover Insights & Investigations
  getInsights: () => fetcher<{ status: string; insights: InsightItem[] }>("/discover"),

  runInvestigation: (question: string, tableContext?: string) =>
    fetcher<InvestigationResponse>("/investigate", {
      method: "POST",
      body: JSON.stringify({ question, table_context: tableContext })
    })
};
