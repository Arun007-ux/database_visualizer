import os
import sqlite3
from typing import Optional, Dict, Any
from sqlalchemy import create_engine, Engine, text, inspect
from app.core.config import settings

class DatabaseManager:
    """
    Singleton Database Engine Manager supporting dynamic database connections
    (SQLite, PostgreSQL, MySQL, SQL Server via SQLAlchemy).
    """
    def __init__(self):
        self._current_engine: Optional[Engine] = None
        self._current_db_type: str = "sqlite"
        self._current_db_name: str = "datanova_demo.db"
        self._current_connection_params: Dict[str, Any] = {}
        
        # Initialize default demo DB on startup
        self.initialize_demo_db()

    def initialize_demo_db(self):
        """Creates and seeds the rich demo SQLite database if not present."""
        db_url = (settings.DATABASE_URL or "").strip()
        if db_url:
            try:
                inferred_db_type = "sqlite"
                if db_url.startswith("postgresql"):
                    inferred_db_type = "postgresql"
                elif db_url.startswith("mysql"):
                    inferred_db_type = "mysql"

                self.connect_custom_database(inferred_db_type, database_url=db_url)
                return
            except Exception:
                # Fall back to the local demo database if the configured URL is unavailable.
                pass

        db_path = settings.DEFAULT_DB_PATH
        db_exists = os.path.exists(db_path)
        
        conn_str = f"sqlite:///{db_path}"
        self._current_engine = create_engine(conn_str, connect_args={"check_same_thread": False})
        self._current_db_type = "sqlite"
        self._current_db_name = "Demo E-Commerce DB"

        with self._current_engine.begin() as conn:
            # Table 1: customers
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS customers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT UNIQUE,
                    city TEXT,
                    country TEXT DEFAULT 'India',
                    segment TEXT DEFAULT 'Standard',
                    created_at TEXT NOT NULL
                );
            """))

            # Table 2: products
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS products (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    category TEXT NOT NULL,
                    price REAL NOT NULL,
                    stock_count INTEGER DEFAULT 50,
                    created_at TEXT NOT NULL
                );
            """))

            # Table 3: orders
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS orders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customer_id INTEGER NOT NULL,
                    order_date TEXT NOT NULL,
                    total_amount REAL NOT NULL,
                    status TEXT DEFAULT 'Completed',
                    payment_method TEXT DEFAULT 'Credit Card',
                    FOREIGN KEY (customer_id) REFERENCES customers(id)
                );
            """))

            # Table 4: order_items
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS order_items (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    order_id INTEGER NOT NULL,
                    product_id INTEGER NOT NULL,
                    quantity INTEGER NOT NULL,
                    unit_price REAL NOT NULL,
                    FOREIGN KEY (order_id) REFERENCES orders(id),
                    FOREIGN KEY (product_id) REFERENCES products(id)
                );
            """))

            # Table 5: reviews
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS reviews (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    product_id INTEGER NOT NULL,
                    customer_id INTEGER NOT NULL,
                    rating INTEGER NOT NULL,
                    comment TEXT,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (product_id) REFERENCES products(id),
                    FOREIGN KEY (customer_id) REFERENCES customers(id)
                );
            """))

            # Check if customers populated
            res = conn.execute(text("SELECT COUNT(*) FROM customers")).scalar()
            if res == 0:
                self._seed_demo_data(conn)

    def _seed_demo_data(self, conn):
        """Seeds realistic demonstration records with temporal variance and realistic statistics."""
        # Seed Customers
        customers_data = [
            (1, 'Arun Essaki', 'arun@example.com', 'Chennai', 'India', 'VIP', '2025-01-10'),
            (2, 'Priya Sharma', 'priya@example.com', 'Bangalore', 'India', 'VIP', '2025-01-15'),
            (3, 'Rahul Verma', 'rahul@example.com', 'Mumbai', 'India', 'Standard', '2025-02-01'),
            (4, 'Ananya Iyer', 'ananya@example.com', 'Chennai', 'India', 'Standard', '2025-02-12'),
            (5, 'Karthik Raja', 'karthik@example.com', 'Hyderabad', 'India', 'Enterprise', '2025-03-05'),
            (6, 'Vikram Mehta', 'vikram@example.com', 'Delhi', 'India', 'Standard', '2025-03-20'),
            (7, 'Sneha Patel', 'sneha@example.com', 'Ahmedabad', 'India', 'VIP', '2025-04-02'),
            (8, 'Rohan Gupta', None, 'Kolkata', 'India', 'Standard', '2025-04-18'), # Null email test
            (9, 'Deepa Nair', 'deepa@example.com', 'Kochi', 'India', 'Standard', '2025-05-01'),
            (10, 'Suresh Reddy', 'suresh@example.com', 'Hyderabad', 'India', 'Enterprise', '2025-05-15'),
            (11, 'Meera Joshi', 'meera@example.com', 'Pune', 'India', 'Standard', '2025-06-01'),
            (12, 'Amit Kumar', 'amit@example.com', 'Delhi', 'India', 'Standard', '2025-06-10')
        ]
        for c in customers_data:
            conn.execute(text("INSERT INTO customers (id, name, email, city, country, segment, created_at) VALUES (:1, :2, :3, :4, :5, :6, :7)"),
                         {"1": c[0], "2": c[1], "3": c[2], "4": c[3], "5": c[4], "6": c[5], "7": c[6]})

        # Seed Products
        products_data = [
            (1, 'Quantum X Pro Laptop', 'Electronics', 125000.0, 35, '2025-01-01'),
            (2, 'Aura Wireless Headphones', 'Electronics', 14999.0, 120, '2025-01-05'),
            (3, 'ErgoFit Mechanical Keyboard', 'Accessories', 8500.0, 80, '2025-01-10'),
            (4, 'Precision Optical Mouse', 'Accessories', 3200.0, 200, '2025-01-15'),
            (5, 'UltraClear 4K Monitor 27"', 'Electronics', 42000.0, 45, '2025-02-01'),
            (6, 'Smart Hub Workstation Desk', 'Furniture', 28500.0, 15, '2025-02-10'),
            (7, 'Lumbar Tech Ergonomic Chair', 'Furniture', 19500.0, 25, '2025-02-15'),
            (8, 'Type-C Multi-Port Dock', 'Accessories', 6500.0, 150, '2025-03-01')
        ]
        for p in products_data:
            conn.execute(text("INSERT INTO products (id, title, category, price, stock_count, created_at) VALUES (:1, :2, :3, :4, :5, :6)"),
                         {"1": p[0], "2": p[1], "3": p[2], "4": p[3], "5": p[4], "6": p[5]})

        # Seed Orders with revenue spikes and recent dips for investigation
        orders_data = [
            (1, 1, '2025-06-01', 139999.0, 'Completed', 'Credit Card'),
            (2, 2, '2025-06-03', 14999.0, 'Completed', 'UPI'),
            (3, 3, '2025-06-05', 8500.0, 'Completed', 'UPI'),
            (4, 5, '2025-06-10', 167000.0, 'Completed', 'Net Banking'),
            (5, 1, '2025-06-15', 42000.0, 'Completed', 'Credit Card'),
            (6, 7, '2025-06-20', 28500.0, 'Completed', 'Credit Card'),
            (7, 4, '2025-06-25', 19500.0, 'Completed', 'UPI'),
            (8, 10, '2025-07-01', 250000.0, 'Completed', 'Corporate Pay'),
            (9, 2, '2025-07-05', 42000.0, 'Completed', 'Credit Card'),
            (10, 6, '2025-07-12', 6500.0, 'Completed', 'UPI'),
            (11, 9, '2025-07-18', 14999.0, 'Completed', 'UPI'),
            (12, 5, '2025-07-25', 125000.0, 'Completed', 'Credit Card'),
            # Recent drop in Electronics sales in August
            (13, 11, '2025-08-01', 8500.0, 'Completed', 'UPI'),
            (14, 12, '2025-08-03', 3200.0, 'Completed', 'UPI'),
            (15, 3, '2025-08-05', 6500.0, 'Completed', 'Credit Card')
        ]
        for o in orders_data:
            conn.execute(text("INSERT INTO orders (id, customer_id, order_date, total_amount, status, payment_method) VALUES (:1, :2, :3, :4, :5, :6)"),
                         {"1": o[0], "2": o[1], "3": o[2], "4": o[3], "5": o[4], "6": o[5]})

        # Seed Order Items
        items_data = [
            (1, 1, 1, 1, 125000.0),
            (2, 1, 2, 1, 14999.0),
            (3, 2, 2, 1, 14999.0),
            (4, 3, 3, 1, 8500.0),
            (5, 4, 1, 1, 125000.0),
            (6, 4, 5, 1, 42000.0),
            (7, 5, 5, 1, 42000.0),
            (8, 6, 6, 1, 28500.0),
            (9, 7, 7, 1, 19500.0),
            (10, 8, 1, 2, 125000.0),
            (11, 9, 5, 1, 42000.0),
            (12, 10, 8, 1, 6500.0),
            (13, 11, 2, 1, 14999.0),
            (14, 12, 1, 1, 125000.0),
            (15, 13, 3, 1, 8500.0),
            (16, 14, 4, 1, 3200.0),
            (17, 15, 8, 1, 6500.0)
        ]
        for item in items_data:
            conn.execute(text("INSERT INTO order_items (id, order_id, product_id, quantity, unit_price) VALUES (:1, :2, :3, :4, :5)"),
                         {"1": item[0], "2": item[1], "3": item[2], "4": item[3], "5": item[4]})

        # Seed Reviews
        reviews_data = [
            (1, 1, 1, 5, 'Superb performance laptop! Handles high workload smoothly.', '2025-06-05'),
            (2, 2, 2, 4, 'Noise cancelling is great, audio is crisp.', '2025-06-08'),
            (3, 3, 3, 5, 'Tactile switches feel amazing for coding.', '2025-06-12'),
            (4, 5, 1, 5, 'Display is stunning, zero glare.', '2025-06-18'),
            (5, 6, 6, 4, 'Sturdy desk with nice cable routing.', '2025-06-25'),
            (6, 7, 4, 3, None, '2025-07-02') # Null comment test
        ]
        for r in reviews_data:
            conn.execute(text("INSERT INTO reviews (id, product_id, customer_id, rating, comment, created_at) VALUES (:1, :2, :3, :4, :5, :6)"),
                         {"1": r[0], "2": r[1], "3": r[2], "4": r[3], "5": r[4], "6": r[5]})

    def connect_custom_database(self, db_type: str, connection_string: str = None, **kwargs) -> Dict[str, Any]:
        """
        Connects DataNova to an arbitrary database (SQLite, PostgreSQL, MySQL, etc.)
        """
        try:
            db_type_lower = db_type.lower()
            database_url = kwargs.get("database_url") or kwargs.get("url") or connection_string

            if database_url:
                conn_str = database_url
                if db_type_lower == "sqlite" and not conn_str.startswith("sqlite"):
                    conn_str = f"sqlite:///{conn_str}"
                new_engine = create_engine(conn_str, connect_args={"check_same_thread": False} if db_type_lower == "sqlite" else {})
                db_name = kwargs.get("database") or os.path.basename(conn_str.split("/")[-1]) if db_type_lower == "sqlite" else conn_str.split("/")[-1]
            elif db_type_lower == "sqlite":
                path = kwargs.get("path") or kwargs.get("database") or "custom.db"
                if not os.path.isabs(path):
                    path = os.path.abspath(path)
                conn_str = f"sqlite:///{path}"
                new_engine = create_engine(conn_str, connect_args={"check_same_thread": False})
                db_name = os.path.basename(path)
            elif db_type_lower in ("postgresql", "postgres"):
                host = kwargs.get("host", "localhost")
                port = kwargs.get("port", 5432)
                user = kwargs.get("username") or kwargs.get("user") or "postgres"
                password = kwargs.get("password", "")
                dbname = kwargs.get("database", "postgres")
                conn_str = f"postgresql://{user}:{password}@{host}:{port}/{dbname}"
                new_engine = create_engine(conn_str)
                db_name = dbname
            elif db_type_lower in ("mysql", "mariadb"):
                host = kwargs.get("host", "localhost")
                port = kwargs.get("port", 3306)
                user = kwargs.get("username") or kwargs.get("user") or "root"
                password = kwargs.get("password", "")
                dbname = kwargs.get("database", "mysql")
                conn_str = f"mysql+pymysql://{user}:{password}@{host}:{port}/{dbname}"
                new_engine = create_engine(conn_str)
                db_name = dbname
            else:
                raise ValueError(f"Unsupported database engine type: {db_type}")

            # Test connection
            with new_engine.connect() as conn:
                conn.execute(text("SELECT 1"))

            self._current_engine = new_engine
            self._current_db_type = db_type_lower
            self._current_db_name = db_name
            self._current_connection_params = kwargs

            return {
                "status": "success",
                "message": f"Successfully connected to {db_type} database '{db_name}'",
                "database_name": db_name,
                "db_type": db_type_lower
            }
        except Exception as e:
            raise RuntimeError(f"Database connection failed: {str(e)}")

    def get_engine(self) -> Engine:
        if not self._current_engine:
            self.initialize_demo_db()
        return self._current_engine

    def get_db_info(self) -> Dict[str, Any]:
        return {
            "db_name": self._current_db_name,
            "db_type": self._current_db_type,
            "is_demo": self._current_db_name == "Demo E-Commerce DB"
        }

db_manager = DatabaseManager()
