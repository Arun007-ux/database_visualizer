import re
from typing import Tuple

DANGEROUS_KEYWORDS = [
    r"\bINSERT\b", r"\bUPDATE\b", r"\bDELETE\b", r"\bDROP\b", r"\bALTER\b",
    r"\bTRUNCATE\b", r"\bCREATE\b", r"\bGRANT\b", r"\bREVOKE\b", r"\bATTACH\b",
    r"\bDETACH\b", r"\bVACUUM\b", r"\bREPLACE\b", r"\bEXEC\b", r"\bEXECUTE\b",
    r"\bPRAGMA\b"
]

def validate_readonly_sql(sql: str) -> Tuple[bool, str]:
    """
    Validates that a given SQL query is read-only and safe to execute.
    Returns (is_valid, error_message)
    """
    if not sql or not sql.strip():
        return False, "SQL query cannot be empty."

    sql_clean = re.sub(r'--.*?\n', '', sql)
    sql_clean = re.sub(r'/\*.*?\*/', '', sql_clean, flags=re.DOTALL)
    sql_clean = sql_clean.strip()

    # Check allowed starting statements
    first_word = sql_clean.split()[0].upper() if sql_clean.split() else ""
    if first_word not in ("SELECT", "WITH", "EXPLAIN"):
        return False, f"Security Violation: Only SELECT or WITH queries are permitted. Got '{first_word}'."

    # Check forbidden dangerous keywords
    for pattern in DANGEROUS_KEYWORDS:
        if re.search(pattern, sql_clean, re.IGNORECASE):
            match = re.search(pattern, sql_clean, re.IGNORECASE).group(0)
            return False, f"Security Violation: Query contains forbidden command '{match}'."

    # Prevent multi-statement query injection (semicolons separating queries)
    statements = [s.strip() for s in sql_clean.split(';') if s.strip()]
    if len(statements) > 1:
        return False, "Security Violation: Multiple SQL statements in a single execution are prohibited."

    return True, ""

def enforce_query_limit(sql: str, default_limit: int = 100) -> str:
    """
    Ensures that a SELECT query has a row LIMIT attached to prevent massive result sets.
    """
    sql_clean = sql.strip().rstrip(';')
    if not re.search(r'\bLIMIT\b', sql_clean, re.IGNORECASE):
        sql_clean += f" LIMIT {default_limit}"
    return sql_clean
