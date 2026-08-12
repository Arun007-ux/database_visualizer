from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class ConnectRequest(BaseModel):
    db_type: str = Field(..., example="sqlite")
    host: Optional[str] = None
    port: Optional[int] = None
    database: Optional[str] = None
    username: Optional[str] = None
    password: Optional[str] = None
    path: Optional[str] = None
    ssl: Optional[bool] = False
    database_url: Optional[str] = None
    url: Optional[str] = None

class ColumnInfo(BaseModel):
    name: str
    type: str
    nullable: bool
    primary_key: bool = False
    unique: bool = False
    semantic_type: Optional[str] = "TEXT"

class RelationshipInfo(BaseModel):
    from_columns: List[str]
    to_table: str
    to_columns: List[str]

class TableSummary(BaseModel):
    name: str
    row_count: int
    column_count: int
    columns: List[ColumnInfo]
    relationships: List[RelationshipInfo]
    primary_keys: List[str] = []

class DatabaseDiscoverResponse(BaseModel):
    status: str = "success"
    database: str
    db_type: str
    table_count: int
    total_rows: int
    relationships_count: int
    tables: List[TableSummary]

class ColumnProfileDetail(BaseModel):
    column_name: str
    data_type: str
    total_count: int
    null_count: int
    null_percentage: float
    unique_count: int
    unique_percentage: float
    min_val: Optional[Any] = None
    max_val: Optional[Any] = None
    avg_val: Optional[float] = None
    median_val: Optional[float] = None
    top_values: List[Dict[str, Any]] = []
    semantic_type: str = "UNKNOWN"
    quality_status: str = "Good"

class TableProfileResponse(BaseModel):
    table_name: str
    row_count: int
    column_count: int
    columns: List[ColumnProfileDetail]

class GraphNodeData(BaseModel):
    label: str
    rowCount: int
    columns: List[Dict[str, Any]]
    primaryKeys: List[str]

class GraphNode(BaseModel):
    id: str
    type: str = "tableNode"
    position: Dict[str, float]
    data: GraphNodeData

class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str
    animated: bool = True

class DatabaseGraphResponse(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]

class AIQuestionRequest(BaseModel):
    question: str
    conversation_id: Optional[str] = None

class VisualizationConfig(BaseModel):
    type: str  # 'line', 'bar', 'pie', 'stat', 'table'
    title: Optional[str] = None
    x_key: Optional[str] = None
    y_keys: List[str] = []
    data: List[Dict[str, Any]] = []

class AIQuestionResponse(BaseModel):
    status: str = "success"
    question: str
    answer: str
    sql: Optional[str] = None
    tables_used: List[str] = []
    evidence: List[str] = []
    confidence: str = "high" # 'high', 'medium', 'low'
    data: List[Dict[str, Any]] = []
    visualization: Optional[VisualizationConfig] = None

class InsightItem(BaseModel):
    id: str
    title: str
    description: str
    severity: str  # 'critical', 'important', 'notice', 'positive'
    category: str  # 'concentration', 'null_spike', 'distribution', 'growth', 'quality'
    evidence: List[str]
    tables: List[str]
    suggested_action: Optional[str] = None

class ProactiveDiscoverResponse(BaseModel):
    status: str = "success"
    insights: List[InsightItem]

class InvestigationStep(BaseModel):
    step_number: int
    title: str
    status: str  # 'completed', 'in_progress', 'pending'
    detail: str

class InvestigationRequest(BaseModel):
    question: str
    table_context: Optional[str] = None

class InvestigationResponse(BaseModel):
    status: str = "success"
    question: str
    finding: str
    primary_cause: str
    contributing_factors: List[str]
    confidence: str
    steps: List[InvestigationStep]
    evidence: List[str]
    executed_queries: List[str]
    tables_analyzed: List[str]

class HealthScoreBreakdown(BaseModel):
    overall_score: int
    schema_quality: int
    data_completeness: int
    duplicate_risk: int
    relationship_integrity: int
    data_consistency: int
    issues_detected: List[str]

class DataDNASummary(BaseModel):
    detected_domain: str
    purpose: str
    core_entities: List[str]
    important_dimensions: List[str]
    important_metrics: List[str]
    temporal_columns: List[str]
    quality_score: int
    key_relationships: List[str]
