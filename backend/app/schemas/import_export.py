from pydantic import BaseModel
from typing import Any


class ImportConfirmRequest(BaseModel):
    validation_results: list[dict[str, Any]]
