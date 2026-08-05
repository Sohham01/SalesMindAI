import io
import re
import math
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, Response, File, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import pandas as pd

from app.database.database import get_db
from app.dependencies import get_current_user
from app.models.customer import Customer
from app.models.user import User
from app.models.activity_log import ActivityLog
from app.schemas.import_export import ImportConfirmRequest

router = APIRouter(prefix="/customers", tags=["ImportExport"])
logger = logging.getLogger(__name__)

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB

REQUIRED_COLUMNS = ["name", "email"]
OPTIONAL_COLUMNS = ["company", "phone", "city", "industry", "source", "priority", "lead_status", "revenue", "created_at"]
ALL_COLUMNS = REQUIRED_COLUMNS + OPTIONAL_COLUMNS

VALID_STAGES = ["New", "Lead", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]
VALID_PRIORITIES = ["Low", "Medium", "High"]

REVENUE_COLUMNS = {
    "revenue", "deal_value", "deal_amount", "deal_size", "amount", "annual_revenue",
    "expected_revenue", "contract_value", "potential_revenue", "revenue_amount",
    "total_revenue", "sales_value", "project_value", "opportunity_value", "value", "price",
}
SOURCE_COLUMNS = {"source", "lead_source", "origin", "lead_origin", "channel", "sources"}
STAGE_COLUMNS = {"lead_status", "stage", "sales_stage", "pipeline_stage", "status"}
PRIORITY_COLUMNS = {"priority", "priority_level"}
DATE_COLUMNS = {"created_at", "created", "created_date", "date_added", "added_on", "signup_date", "signup", "joined", "date"}


def parse_number(value):
    """Parse a numeric value that may include currency formatting ($, commas, units)."""
    if value is None:
        return None
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
            return None
        return float(value)
    s = str(value).strip()
    if not s or s.lower() in ("nan", "none", "null", "-", "—"):
        return None
    negative = s.startswith("(") and s.endswith(")")
    if negative:
        s = s[1:-1]
    cleaned = re.sub(r"[^0-9.\-]", "", s)
    if not cleaned or cleaned in (".", "-", "-."):
        return None
    try:
        val = float(cleaned)
    except ValueError:
        return None
    return -abs(val) if negative else val


def parse_datetime(value):
    """Parse a date/time value, returning a UTC-aware datetime or None."""
    if value is None:
        return None
    if isinstance(value, pd.Timestamp):
        if pd.isna(value):
            return None
        return value.to_pydatetime().replace(tzinfo=timezone.utc)
    if isinstance(value, datetime):
        return value.replace(tzinfo=timezone.utc)
    if isinstance(value, (int, float)):
        return None
    s = str(value).strip()
    if not s or s.lower() in ("nan", "none", "null", "-", "—", "n/a", "na"):
        return None
    ts = pd.to_datetime(s, errors="coerce")
    if pd.isna(ts):
        return None
    return ts.to_pydatetime().replace(tzinfo=timezone.utc)


def normalize_import_columns(df):
    """Map common/ambiguous column names to the canonical import columns."""
    renamed = {}
    targets = {"lead_status": None, "revenue": None, "source": None, "priority": None, "created_at": None}
    for col in df.columns:
        norm = col.strip().lower().replace(" ", "_").replace("-", "_")
        if norm in targets and targets[norm] is None:
            targets[norm] = col
    for col in df.columns:
        norm = col.strip().lower().replace(" ", "_").replace("-", "_")
        dest = None
        if targets["lead_status"] is None and (norm in STAGE_COLUMNS or "stage" in norm or norm == "status"):
            dest = "lead_status"
        elif targets["revenue"] is None and (norm in REVENUE_COLUMNS or "revenue" in norm):
            dest = "revenue"
        elif targets["source"] is None and (norm in SOURCE_COLUMNS or "source" in norm):
            dest = "source"
        elif targets["priority"] is None and (norm in PRIORITY_COLUMNS or "priority" in norm):
            dest = "priority"
        elif targets["created_at"] is None and (norm in DATE_COLUMNS or norm.endswith("created_at")):
            dest = "created_at"
        if dest and targets[dest] is None:
            targets[dest] = col
            renamed[col] = dest
    return df.rename(columns=renamed)


def get_user_customers(db: Session, current_user: User):
    return db.query(Customer).filter(Customer.user_id == current_user.id).all()


def validate_row(row, row_index, existing_emails):
    errors = []
    warnings = []

    name = str(row.get("name", "")).strip()
    email = str(row.get("email", "")).strip()
    stage = str(row.get("lead_status", "")).strip()
    priority = str(row.get("priority", "")).strip()

    if not name:
        errors.append("Name is required")
    if not email:
        errors.append("Email is required")
    elif "@" not in email:
        errors.append("Invalid email format")
    elif email in existing_emails:
        warnings.append("Duplicate email")

    if stage and stage not in VALID_STAGES:
        errors.append(f"Invalid stage: {stage}")
    if priority and priority not in VALID_PRIORITIES:
        errors.append(f"Invalid priority: {priority}")

    rev_raw = row.get("revenue", 0)
    if rev_raw is not None and str(rev_raw).strip() not in ("", "nan", "NaN", "none", "None"):
        parsed_revenue = parse_number(rev_raw)
        if parsed_revenue is None:
            errors.append("Invalid revenue value")
        elif parsed_revenue < 0:
            errors.append("Revenue cannot be negative")

    created_raw = row.get("created_at")
    if created_raw is not None and str(created_raw).strip() not in ("", "nan", "NaN", "none", "None"):
        if parse_datetime(created_raw) is None:
            warnings.append("Invalid date")

    return {
        "row": row_index + 1,
        "data": row.to_dict(),
        "errors": errors,
        "warnings": warnings,
        "valid": len(errors) == 0,
    }


@router.post("/import")
async def import_customers_preview(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required")

    contents = await file.read()
    if len(contents) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 5 MB.")

    try:
        if file.filename.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(contents))
        elif file.filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(contents))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Use CSV or XLSX.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read file: {str(e)}")

    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    df = normalize_import_columns(df)

    missing_required = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing_required:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {', '.join(missing_required)}. Required: {', '.join(REQUIRED_COLUMNS)}"
        )

    existing_customers = get_user_customers(db, current_user)
    existing_emails = {c.email.lower() for c in existing_customers}

    preview_rows = []
    validation_results = []

    for idx, row in df.iterrows():
        result = validate_row(row, idx, existing_emails)
        validation_results.append(result)
        if len(preview_rows) < 10:
            preview_rows.append(result["data"])

    valid_count = sum(1 for r in validation_results if r["valid"])
    invalid_count = len(validation_results) - valid_count
    duplicates = sum(1 for r in validation_results if any("Duplicate" in w for w in r["warnings"]))

    return {
        "preview": preview_rows,
        "total_rows": len(df),
        "valid_count": valid_count,
        "invalid_count": invalid_count,
        "duplicates": duplicates,
        "validation_results": validation_results,
        "columns_found": list(df.columns),
    }


@router.post("/import/confirm")
def import_customers_confirm(
    import_data: ImportConfirmRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        validation_results = import_data.validation_results
        if not validation_results:
            raise HTTPException(status_code=400, detail="No data to import")

        valid_rows = [r for r in validation_results if r.get("valid")]
        if not valid_rows:
            raise HTTPException(status_code=400, detail="No valid rows to import")

        existing_emails = {
            c.email.lower() for c in db.query(Customer).filter(Customer.user_id == current_user.id).all()
        }

        imported = 0
        skipped = 0

        def sanitize_value(val):
            if val is None:
                return None
            if isinstance(val, float) and (math.isnan(val) or math.isinf(val)):
                return None
            return val

        for row_result in valid_rows:
            data = row_result.get("data", {})
            email = str(data.get("email", "")).strip().lower()

            if not email or email in existing_emails:
                skipped += 1
                continue

            def to_str(val):
                v = sanitize_value(val)
                if v is None:
                    return None
                s = str(v).strip()
                return s if s and s.lower() != "none" and s.lower() != "nan" else None

            created = parse_datetime(data.get("created_at"))

            customer = Customer(
                name=str(data.get("name", "")).strip(),
                email=email,
                company=to_str(data.get("company")),
                phone=to_str(data.get("phone")),
                city=to_str(data.get("city")),
                industry=to_str(data.get("industry")),
                source=to_str(data.get("source")),
                priority=to_str(data.get("priority")) or "Medium",
                lead_status=to_str(data.get("lead_status")) or "New",
                revenue=parse_number(data.get("revenue")) or 0,
                user_id=current_user.id,
            )
            if created is not None:
                customer.created_at = created
            db.add(customer)
            existing_emails.add(email)
            imported += 1

        if imported > 0:
            db.commit()

        log_entry = ActivityLog(
            action="Customers Imported",
            details=f"Imported {imported} customers, skipped {skipped} duplicates.",
            user_id=current_user.id,
        )
        db.add(log_entry)
        db.commit()

        return {
            "imported": imported,
            "skipped": skipped,
            "invalid": len(validation_results) - len(valid_rows),
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Import confirm failed")
        raise HTTPException(status_code=500, detail="Import failed. Please check your data and try again.")


@router.get("/export/csv")
def export_customers_csv(
    filter_type: str = Query("all", pattern="^(all|filtered)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    customers = db.query(Customer).filter(Customer.user_id == current_user.id).all()

    data = []
    for c in customers:
        data.append({
            "name": c.name,
            "email": c.email,
            "company": c.company or "",
            "phone": c.phone or "",
            "city": c.city or "",
            "industry": c.industry or "",
            "source": c.source or "",
            "priority": c.priority or "",
            "lead_status": c.lead_status or "",
            "revenue": c.revenue or 0,
            "created_at": c.created_at.strftime("%Y-%m-%d") if c.created_at else "",
        })

    df = pd.DataFrame(data)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    stream.seek(0)

    return Response(
        content=stream.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=customers_export.csv"},
    )


@router.get("/export/xlsx")
def export_customers_xlsx(
    filter_type: str = Query("all", pattern="^(all|filtered)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    customers = db.query(Customer).filter(Customer.user_id == current_user.id).all()

    data = []
    for c in customers:
        data.append({
            "name": c.name,
            "email": c.email,
            "company": c.company or "",
            "phone": c.phone or "",
            "city": c.city or "",
            "industry": c.industry or "",
            "source": c.source or "",
            "priority": c.priority or "",
            "lead_status": c.lead_status or "",
            "revenue": c.revenue or 0,
            "created_at": c.created_at.strftime("%Y-%m-%d") if c.created_at else "",
        })

    df = pd.DataFrame(data)
    stream = io.BytesIO()
    with pd.ExcelWriter(stream, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Customers")
    stream.seek(0)

    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=customers_export.xlsx"},
    )


@router.get("/import/template")
def download_import_template():
    template_data = [
        {
            "name": "John Doe",
            "email": "john@example.com",
            "company": "Acme Corp",
            "phone": "+1234567890",
            "city": "New York",
            "industry": "Technology",
            "source": "Website",
            "priority": "High",
            "lead_status": "New",
            "revenue": 5000,
            "created_at": "2026-07-01",
        }
    ]

    df = pd.DataFrame(template_data)
    stream = io.BytesIO()
    with pd.ExcelWriter(stream, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Template")
    stream.seek(0)

    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=customer_import_template.xlsx"},
    )
