export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  primary_key: boolean;
  unique: boolean;
  semantic_type: string;
}

export interface RelationshipInfo {
  from_columns: string[];
  to_table: string;
  to_columns: string[];
}

export interface TableSummary {
  name: string;
  row_count: number;
  column_count: number;
  columns: ColumnInfo[];
  relationships: RelationshipInfo[];
  primary_keys: string[];
}

export interface DatabaseDiscoverResponse {
  status: string;
  database: string;
  db_type: string;
  table_count: number;
  total_rows: number;
  relationships_count: number;
  tables: TableSummary[];
}

export interface ColumnProfileDetail {
  column_name: string;
  data_type: string;
  total_count: number;
  null_count: number;
  null_percentage: number;
  unique_count: number;
  unique_percentage: number;
  min_val?: any;
  max_val?: any;
  avg_val?: number;
  median_val?: number;
  top_values: { value: string; count: number }[];
  semantic_type: string;
  quality_status: string;
}

export interface TableProfileResponse {
  table_name: string;
  row_count: number;
  column_count: number;
  columns: ColumnProfileDetail[];
}

export interface GraphNodeData extends Record<string, unknown> {
  label: string;
  rowCount: number;
  columns: { name: string; type: string; isPk: boolean; semanticType: string }[];
  primaryKeys: string[];
}

export interface GraphNode {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: GraphNodeData;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  animated?: boolean;
}

export interface DatabaseGraphResponse {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface DatabaseSummaryResponse {
  status: string;
  summary: string;
  highlights: string[];
  focus_areas: string[];
  table_count: number;
  total_rows: number;
  tables: string[];
}
