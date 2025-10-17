import logging
import sys
from pathlib import Path
import os

def setup_logging():
    """Working logging setup with both console and file"""
    
    log_dir = Path("./app_logs")
    log_dir.mkdir(exist_ok=True)
    
    log_file = log_dir / "app.log"
    
    logging.getLogger().handlers = []
    
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(formatter)
    
    file_handler = logging.FileHandler(log_file, encoding='utf-8')
    file_handler.setFormatter(formatter)
    
    root_logger = logging.getLogger()
    root_logger.setLevel(logging.INFO)
    root_logger.addHandler(console_handler)
    root_logger.addHandler(file_handler)
    
    print(f"✅ Logging configured. File: {log_file.absolute()}")

def get_logger(name: str):
    """Get a logger instance"""
    return logging.getLogger(name)