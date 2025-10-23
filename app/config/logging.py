import logging
import sys
from pathlib import Path
import os
import colorlog
import re
# Create a color formatter
log_colors = {
    'DEBUG': 'cyan',
    'INFO': 'green',
    'WARNING': 'yellow',
    'ERROR': 'red',
    'CRITICAL': 'bold_red',
}
GREEN = "\033[92m"
RESET = "\033[0m"
class PartialColorFormatter(colorlog.ColoredFormatter):
    def format(self, record):
        message = super().format(record)
        # Color only INFO and 200 OK
        message = re.sub(r'INFO', f'{GREEN}INFO{RESET}', message)
        message = re.sub(r'200 OK', f'{GREEN}200 OK{RESET}', message)
        return message


def setup_logging():
    """Working logging setup with both console and file"""
    
    log_dir = Path("./app_logs")
    log_dir.mkdir(exist_ok=True)
    
    log_file = log_dir / "app.log"
    
    logging.getLogger().handlers = []
    
    formatter = PartialColorFormatter(
        "%(log_color)s%(levelname)s: %(name)s  - %(message)s - %(asctime)s ",
        log_colors=log_colors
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

setup_logging()
logger = get_logger(__name__)
