export interface HealthScoreBreakdown {
  overall_score: number;
  schema_quality: number;
  data_completeness: number;
  duplicate_risk: number;
  relationship_integrity: number;
  data_consistency: number;
  issues_detected: string[];
}

export interface AnalyticsOverview {
  status: string;
  database_name: string;
  db_type: string;
  table_count: number;
  total_rows: number;
  relationships_count: number;
  health_score: number;
  health_breakdown: HealthScoreBreakdown;
}

export interface DataDNASummary {
  detected_domain: string;
  purpose: string;
  core_entities: string[];
  important_dimensions: string[];
  important_metrics: string[];
  temporal_columns: string[];
  quality_score: number;
  key_relationships: string[];
}

export interface TemporalTrendPoint {
  date: string;
  records: number;
  value?: number;
}

export interface TimeMachineTrends {
  has_temporal_data: boolean;
  message?: string;
  target_table?: string;
  target_column?: string;
  metric_column?: string;
  trends: TemporalTrendPoint[];
}

export interface InsightItem {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'important' | 'notice' | 'positive';
  category: 'concentration' | 'null_spike' | 'distribution' | 'growth' | 'quality';
  evidence: string[];
  tables: string[];
  suggested_action?: string;
}
